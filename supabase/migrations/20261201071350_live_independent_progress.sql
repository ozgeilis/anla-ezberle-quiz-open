-- Local candidate only: live rollout and Edge deployment require separate approval.
-- Version 0 preserves every existing room. Version 1 is requested only by new clients.
BEGIN;
SET LOCAL lock_timeout='5s';
DO $$ BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='quiz_private.live_advance(uuid)'::regprocedure)<>'60abe935ee2bfd517f14b3745d5e7420'
 OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='quiz_private.live_view(uuid,uuid)'::regprocedure)<>'6e400df03cc1ad931968cd6912f97061'
 OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='public.live_room_command(uuid,text,jsonb)'::regprocedure)<>'a130dbe4f25bbac8c2086bd49d04630e'
 THEN RAISE EXCEPTION 'Independent live source drift: stop and review'; END IF;
END $$;
ALTER TABLE quiz_private.live_config ADD COLUMN independent_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE quiz_private.live_rooms ADD COLUMN pacing_version integer NOT NULL DEFAULT 0 CHECK(pacing_version IN(0,1));
ALTER TABLE quiz_private.live_members
 ADD COLUMN next_position integer NOT NULL DEFAULT 1 CHECK(next_position BETWEEN 1 AND 16),
 ADD COLUMN question_opened_at timestamptz,
 ADD COLUMN finished_at timestamptz;
CREATE FUNCTION quiz_private.live_guard_pacing() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.pacing_version<>OLD.pacing_version THEN RAISE EXCEPTION 'Room pacing is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER live_guard_pacing BEFORE UPDATE ON quiz_private.live_rooms FOR EACH ROW EXECUTE FUNCTION quiz_private.live_guard_pacing();

-- The room row lock serializes answers, polling, timeouts and final rewards.
-- A disconnected player's clock continues; unanswered questions expire without
-- revealing their keys. All roster members must finish before any reward/review.
CREATE FUNCTION quiz_private.live_independent_advance(room_uuid uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r quiz_private.live_rooms;t timestamptz;pos integer;opened timestamptz;finished timestamptz;
 m record;ans integer;right_n integer;top_score integer;top_count integer;credit boolean;win boolean;old_badges text[];changed boolean=false;
BEGIN
 SELECT * INTO r FROM quiz_private.live_rooms WHERE id=room_uuid FOR UPDATE;
 t=clock_timestamp();
 IF NOT FOUND OR r.pacing_version<>1 OR r.state NOT IN('countdown','playing') OR t<r.start_at THEN RETURN; END IF;
 FOR m IN SELECT * FROM quiz_private.live_members WHERE room_id=r.id AND in_round AND finished_at IS NULL ORDER BY player_id LOOP
  pos=m.next_position;opened=coalesce(m.question_opened_at,r.start_at);finished=NULL;
  IF m.left_at IS NOT NULL THEN pos=r.question_count+1;finished=t;
  ELSE
   WHILE pos<=r.question_count AND t>=opened+make_interval(secs=>r.answer_seconds) LOOP
    opened=opened+make_interval(secs=>r.answer_seconds);pos=pos+1;
   END LOOP;
   IF pos>r.question_count THEN finished=opened; END IF;
  END IF;
  IF pos<>m.next_position OR m.question_opened_at IS DISTINCT FROM opened OR finished IS NOT NULL THEN
   UPDATE quiz_private.live_members SET next_position=pos,question_opened_at=opened,finished_at=finished WHERE room_id=r.id AND player_id=m.player_id;
   changed=true;
  END IF;
 END LOOP;
 IF NOT EXISTS(SELECT 1 FROM quiz_private.live_members WHERE room_id=r.id AND in_round AND finished_at IS NULL)
 AND (SELECT count(*) FROM quiz_private.live_members WHERE room_id=r.id AND in_round)>=2 THEN
  -- Stable advisory-lock ordering serializes rewards across overlapping rooms.
  FOR m IN SELECT player_id FROM quiz_private.live_members WHERE room_id=r.id AND in_round ORDER BY player_id LOOP
   PERFORM pg_advisory_xact_lock(hashtextextended('live-reward:'||m.player_id::text,0));
  END LOOP;
  SELECT max(s),count(*) FILTER(WHERE s=(SELECT max(z.s) FROM(SELECT count(a.position) FILTER(WHERE a.is_correct)::integer s FROM quiz_private.live_members mm LEFT JOIN quiz_private.live_answers a ON a.room_id=mm.room_id AND a.player_id=mm.player_id WHERE mm.room_id=r.id AND mm.in_round GROUP BY mm.player_id) z)) INTO top_score,top_count FROM(SELECT count(a.position) FILTER(WHERE a.is_correct)::integer s FROM quiz_private.live_members mm LEFT JOIN quiz_private.live_answers a ON a.room_id=mm.room_id AND a.player_id=mm.player_id WHERE mm.room_id=r.id AND mm.in_round GROUP BY mm.player_id) x;
  FOR m IN SELECT * FROM quiz_private.live_members WHERE room_id=r.id AND in_round ORDER BY player_id LOOP
   SELECT count(*),count(*) FILTER(WHERE is_correct) INTO ans,right_n FROM quiz_private.live_answers WHERE room_id=r.id AND player_id=m.player_id;
   credit=ans>0 AND NOT EXISTS(SELECT 1 FROM quiz_private.live_rewards WHERE player_id=m.player_id AND set_hash=r.set_hash AND credited) AND (SELECT count(*) FROM quiz_private.live_rewards WHERE player_id=m.player_id AND credited AND recorded_at>t-interval '24 hours')<20;
   win=right_n=top_score AND top_count=1 AND top_score>0;
   INSERT INTO quiz_private.live_rewards(room_id,player_id,score,correct,wrong,unanswered,rank,won,xp,bonus,credited,set_hash,friend_ids)
   SELECT r.id,m.player_id,right_n*100,right_n,ans-right_n,r.question_count-ans,1+(SELECT count(*) FROM(SELECT mm.player_id,count(a.position) FILTER(WHERE a.is_correct) s FROM quiz_private.live_members mm LEFT JOIN quiz_private.live_answers a ON a.room_id=mm.room_id AND a.player_id=mm.player_id WHERE mm.room_id=r.id AND mm.in_round GROUP BY mm.player_id) z WHERE z.s>right_n),win,CASE WHEN credit THEN right_n*10+CASE WHEN win THEN 20 ELSE 0 END ELSE 0 END,CASE WHEN credit AND win THEN 20 ELSE 0 END,credit,r.set_hash,
   coalesce((SELECT array_agg(other.player_id) FROM quiz_private.live_members other WHERE other.room_id=r.id AND other.in_round AND other.player_id<>m.player_id AND EXISTS(SELECT 1 FROM quiz_private.friendships f WHERE f.state='accepted' AND ((f.sender=m.player_id AND f.recipient=other.player_id) OR(f.recipient=m.player_id AND f.sender=other.player_id)))),'{}'::uuid[])
   ON CONFLICT DO NOTHING;
  END LOOP;
  UPDATE quiz_private.live_rooms SET state='completed',phase='completed',position=question_count,revision=revision+1 WHERE id=r.id;
  FOR m IN SELECT * FROM quiz_private.live_members WHERE room_id=r.id AND in_round ORDER BY player_id LOOP
   SELECT coalesce(array_agg(badge_id),'{}') INTO old_badges FROM quiz_private.achievement_awards WHERE player_id=m.player_id;
   PERFORM quiz_private.refresh_achievement_awards(m.player_id);
   UPDATE quiz_private.live_members SET new_badges=coalesce((SELECT array_agg(badge_id ORDER BY badge_id) FROM quiz_private.achievement_awards WHERE player_id=m.player_id AND NOT(badge_id=ANY(old_badges))),'{}') WHERE room_id=r.id AND in_round AND player_id=m.player_id;
  END LOOP;

  RETURN;
 END IF;
 IF changed OR r.state='countdown' THEN
  UPDATE quiz_private.live_rooms SET state='playing',phase='answer',position=1,revision=revision+1 WHERE id=r.id;
 END IF;
END $$;

CREATE FUNCTION quiz_private.live_independent_view(actor uuid,room_uuid uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r quiz_private.live_rooms;me quiz_private.live_members;t timestamptz=clock_timestamp();
BEGIN
 SELECT * INTO r FROM quiz_private.live_rooms WHERE id=room_uuid;
 SELECT * INTO me FROM quiz_private.live_members WHERE room_id=r.id AND player_id=actor AND in_round;
 IF NOT FOUND THEN RETURN quiz_private.failure('ROOM_NOT_FOUND',404); END IF;
 RETURN jsonb_build_object('id',r.id,'contentScope',r.dataset,'pacingVersion',1,'code',r.code,'hostId',r.host_id,
 'state',r.state,'phase',CASE WHEN me.finished_at IS NOT NULL THEN 'waiting' ELSE 'answer' END,
 'position',least(me.next_position,r.question_count),'revision',r.revision,'serverNow',t,'startAt',r.start_at,
 'deadline',CASE WHEN me.finished_at IS NULL THEN me.question_opened_at+make_interval(secs=>r.answer_seconds) END,
 'nextAt',NULL,'expiresAt',r.expires_at,'settings',jsonb_build_object('topic',r.topic,'level',r.level,'count',r.question_count,'seconds',r.answer_seconds),
 'question',CASE WHEN me.finished_at IS NULL THEN r.manifest->(me.next_position-1) END,
 'answer',NULL,'review',NULL,'reward',NULL,'history','[]'::jsonb,
 'players',(SELECT jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'username',p.username,'avatar',p.avatar,
  'ready',m.ready,'left',m.left_at IS NOT NULL,'seenAt',m.seen_at,'answered',false,'finished',m.finished_at IS NOT NULL,
  'score',NULL,'correct',NULL,'wrong',NULL,'unanswered',NULL,'rank',NULL,'won',NULL) ORDER BY m.joined_at,p.id)
  FROM quiz_private.live_members m JOIN quiz_private.player_profiles p ON p.id=m.player_id WHERE m.room_id=r.id AND m.in_round));
END $$;

CREATE FUNCTION quiz_private.live_independent_answer(actor uuid,room_uuid uuid,body jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r quiz_private.live_rooms;me quiz_private.live_members;a quiz_private.live_answers;req uuid;pos integer;opt text;t timestamptz;
BEGIN
 SELECT * INTO r FROM quiz_private.live_rooms WHERE id=room_uuid FOR UPDATE;
 SELECT * INTO me FROM quiz_private.live_members WHERE room_id=r.id AND player_id=actor AND in_round;
 IF NOT FOUND OR r.pacing_version<>1 THEN RETURN quiz_private.failure('ROOM_NOT_FOUND',404); END IF;
 req=(body->>'requestId')::uuid;pos=(body->>'position')::integer;opt=body->>'optionId';
 IF req IS NULL OR pos IS NULL OR opt IS NULL THEN RETURN quiz_private.failure('INVALID_REQUEST'); END IF;
 SELECT * INTO a FROM quiz_private.live_answers WHERE room_id=r.id AND player_id=actor AND (position=pos OR request_id=req) ORDER BY position LIMIT 1;
 IF FOUND THEN
  IF a.position=pos AND a.request_id=req AND a.option_id=opt THEN RETURN quiz_private.live_view(actor,r.id); END IF;
  RETURN quiz_private.failure('ANSWER_LOCKED',409);
 END IF;
 t=clock_timestamp();
 IF r.state<>'playing' OR me.left_at IS NOT NULL OR me.finished_at IS NOT NULL OR pos<>me.next_position
 OR me.question_opened_at IS NULL OR t<me.question_opened_at OR t>=me.question_opened_at+make_interval(secs=>r.answer_seconds)
 THEN RETURN quiz_private.failure('ANSWER_LATE',409); END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(r.manifest->(pos-1)->'options') o WHERE o->>'id'=opt) THEN RETURN quiz_private.failure('INVALID_REQUEST'); END IF;
 INSERT INTO quiz_private.live_answers(room_id,player_id,position,option_id,request_id,is_correct)
 SELECT r.id,actor,pos,opt,req,k.correct_option=opt FROM quiz_private.live_keys k WHERE k.dataset=r.dataset AND k.id=r.manifest->(pos-1)->>'id';
 IF NOT FOUND THEN RAISE EXCEPTION 'Missing live answer key'; END IF;
 UPDATE quiz_private.live_members SET next_position=pos+1,question_opened_at=t,
  finished_at=CASE WHEN pos=r.question_count THEN t END WHERE room_id=r.id AND player_id=actor;
 UPDATE quiz_private.live_rooms SET revision=revision+1 WHERE id=r.id;
 PERFORM quiz_private.live_independent_advance(r.id);
 RETURN quiz_private.live_view(actor,r.id);
END $$;
REVOKE ALL ON FUNCTION quiz_private.live_guard_pacing(),quiz_private.live_independent_advance(uuid),quiz_private.live_independent_view(uuid,uuid),quiz_private.live_independent_answer(uuid,uuid,jsonb) FROM public,anon,authenticated;

-- Patch only bounded branches in the reviewed originals. Owners/ACL/search_path
-- and all authorization, moderation, rate limits, old timing and erasure survive.
DO $patch$
DECLARE original text;updated text;needle text;replacement text;signature text;item jsonb;
BEGIN
 FOR item IN SELECT value FROM jsonb_array_elements($patches$[
  {
    "signature": "quiz_private.live_advance(uuid)",
    "needle": " IF NOT FOUND OR r.state IN('completed','expired','cancelled') THEN RETURN; END IF;",
    "replacement": " IF NOT FOUND OR r.state IN('completed','expired','cancelled') THEN RETURN; END IF;\n IF r.pacing_version=1 AND r.start_at IS NOT NULL THEN PERFORM quiz_private.live_independent_advance(r.id);RETURN; END IF;"
  },
  {
    "signature": "quiz_private.live_view(uuid,uuid)",
    "needle": " q=CASE WHEN r.position>0 THEN r.manifest->(r.position-1) END;",
    "replacement": " IF r.pacing_version=1 AND r.state='playing' THEN RETURN quiz_private.live_independent_view(actor,r.id); END IF;\n q=CASE WHEN r.position>0 THEN r.manifest->(r.position-1) END;"
  },
  {
    "signature": "quiz_private.live_view(uuid,uuid)",
    "needle": "RETURN jsonb_build_object('id',r.id,",
    "replacement": "RETURN jsonb_build_object('id',r.id,'pacingVersion',r.pacing_version,"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": "RETURN jsonb_build_object('combinations',",
    "replacement": "RETURN jsonb_build_object('pacingVersion',CASE WHEN cfg.independent_enabled THEN 1 ELSE 0 END,'combinations',"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": " ELSIF operation='room_create' THEN",
    "replacement": " ELSIF operation='room_create' THEN\n  IF body->>'timingVersion'='3' AND NOT cfg.independent_enabled THEN RETURN quiz_private.failure('UPDATE_REQUIRED',409); END IF;"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": "INSERT INTO quiz_private.live_rooms(code,host_id,request_id,dataset) VALUES(code_text,actor,req,cfg.dataset)",
    "replacement": "INSERT INTO quiz_private.live_rooms(code,host_id,request_id,dataset,pacing_version) VALUES(code_text,actor,req,cfg.dataset,CASE WHEN body->>'timingVersion'='3' THEN 1 ELSE 0 END)"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": "  IF NOT FOUND THEN RETURN quiz_private.failure('INVALID_ROOM',404);END IF;",
    "replacement": "  IF NOT FOUND THEN RETURN quiz_private.failure('INVALID_ROOM',404);END IF;\n  IF r.pacing_version=1 AND body->>'timingVersion' IS DISTINCT FROM '3' THEN RETURN quiz_private.failure('UPDATE_REQUIRED',409); END IF;"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": " PERFORM quiz_private.live_advance(r.id);SELECT * INTO r FROM quiz_private.live_rooms WHERE id=rid;",
    "replacement": " IF r.pacing_version=1 AND body->>'timingVersion' IS DISTINCT FROM '3' THEN RETURN quiz_private.failure('UPDATE_REQUIRED',409); END IF;\n PERFORM quiz_private.live_advance(r.id);SELECT * INTO r FROM quiz_private.live_rooms WHERE id=rid;"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": " IF operation='room_answer' THEN",
    "replacement": " IF operation='room_answer' THEN\n  IF r.pacing_version=1 THEN RETURN quiz_private.live_independent_answer(actor,rid,body); END IF;"
  }
]$patches$::jsonb) LOOP
  signature=item->>'signature';needle=item->>'needle';replacement=item->>'replacement';
  SELECT pg_get_functiondef(signature::regprocedure) INTO original;
  IF (length(original)-length(replace(original,needle,'')))/length(needle)<>1 THEN RAISE EXCEPTION 'Independent live anchor drift: %',signature; END IF;
  updated=replace(original,needle,replacement);EXECUTE updated;
 END LOOP;
END $patch$;
COMMIT;
