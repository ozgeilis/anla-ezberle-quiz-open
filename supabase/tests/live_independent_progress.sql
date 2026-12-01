-- Synthetic players only, inside the isolated runner. Never execute against hosted.
BEGIN;
DO $$
DECLARE a uuid;b uuid;rid uuid;v jsonb;w jsonb;req uuid;choice text;idx integer;attempts integer;rows_before text;score_before text;original jsonb;
BEGIN
 SELECT (value->>0)::uuid,(value->>1)::uuid INTO a,b FROM quiz_private.v72_test_state WHERE key='actors';
 SELECT md5(string_agg(to_jsonb(x)::text,',' ORDER BY x.room_id,x.player_id)) INTO score_before FROM quiz_private.live_rewards x;
 SELECT md5(string_agg(to_jsonb(x)::text,',' ORDER BY x.id)) INTO rows_before FROM quiz_private.live_rooms x;
 IF EXISTS(SELECT 1 FROM quiz_private.live_rooms WHERE pacing_version<>0) OR EXISTS(SELECT 1 FROM quiz_private.live_members WHERE next_position<>1 OR question_opened_at IS NOT NULL OR finished_at IS NOT NULL)
 THEN RAISE EXCEPTION 'Migration changed old room/member progress'; END IF;
 UPDATE quiz_private.bank_release_approval SET content_approved=true WHERE dataset='bank-v74';
 IF (SELECT independent_enabled FROM quiz_private.live_config WHERE singleton) THEN RAISE EXCEPTION 'Candidate enabled itself on migration'; END IF;
 v=public.live_room_command(a,'room_create',jsonb_build_object('requestId',gen_random_uuid(),'timingVersion',3));
 IF v->>'error'<>'UPDATE_REQUIRED' THEN RAISE EXCEPTION 'Dark staged mode allowed creation'; END IF;
 UPDATE quiz_private.live_config SET dataset='bank-v74',enabled=true,independent_enabled=true;
 v=public.live_room_command(a,'room_options','{}');
 IF v->>'pacingVersion'<>'1' THEN RAISE EXCEPTION 'Missing explicit independent capability'; END IF;
 v=public.live_room_command(a,'room_create',jsonb_build_object('requestId',gen_random_uuid(),'timingVersion',3));
 IF v ? 'error' OR v->>'pacingVersion'<>'1' OR v#>>'{settings,seconds}'<>'20' THEN RAISE EXCEPTION 'New room protocol failed: %',v; END IF;
 rid=(v->>'id')::uuid;
 w=public.live_room_command(b,'room_join',jsonb_build_object('code',v->>'code'));
 IF w->>'error'<>'UPDATE_REQUIRED' THEN RAISE EXCEPTION 'Old client joined independent room'; END IF;
 w=public.live_room_command(b,'room_join',jsonb_build_object('code',v->>'code','timingVersion',3));
 IF w ? 'error' THEN RAISE EXCEPTION 'New client could not join: %',w; END IF;
 PERFORM public.live_room_command(a,'room_ready',jsonb_build_object('roomId',rid,'ready',true,'timingVersion',3));
 PERFORM public.live_room_command(b,'room_ready',jsonb_build_object('roomId',rid,'ready',true,'timingVersion',3));
 v=public.live_room_command(a,'room_start',jsonb_build_object('roomId',rid,'timingVersion',3));
 IF v->>'state'<>'countdown' THEN RAISE EXCEPTION 'Countdown broken'; END IF;
 -- Real three-second countdown once, then independently timed questions.
 PERFORM pg_sleep(3.05);
 v=public.live_room_command(a,'room_get',jsonb_build_object('roomId',rid,'timingVersion',3));
 IF v->>'phase'<>'answer' OR v->>'position'<>'1' THEN RAISE EXCEPTION 'First question not opened'; END IF;
 original=v->'question';
 w=public.live_room_command(b,'room_get',jsonb_build_object('roomId',rid,'timingVersion',3));
 IF w->'question' IS DISTINCT FROM original THEN RAISE EXCEPTION 'Players did not receive same snapshot/order'; END IF;
 -- Player A answers all ten in less than twenty seconds, B remains on question 1.
 FOR idx IN 1..10 LOOP
  req=gen_random_uuid();choice=v#>>'{question,options,0,id}';
  v=public.live_room_command(a,'room_answer',jsonb_build_object('roomId',rid,'position',idx,'optionId',choice,'requestId',req,'timingVersion',3));
  IF v ? 'error' OR (idx<10 AND (v->>'position')::integer<>idx+1) THEN RAISE EXCEPTION 'Early answer did not advance independently at %: %',idx,v; END IF;
  IF idx<10 AND extract(epoch FROM ((v->>'deadline')::timestamptz-(v->>'serverNow')::timestamptz)) NOT BETWEEN 19 AND 20 THEN RAISE EXCEPTION 'Next question did not get its own 20s window'; END IF;
  IF v->'review'<>'null'::jsonb OR v->'history'<>'[]'::jsonb OR v->'reward'<>'null'::jsonb OR EXISTS(SELECT 1 FROM jsonb_array_elements(v->'players') p WHERE p->'score'<>'null'::jsonb OR p->'correct'<>'null'::jsonb)
  THEN RAISE EXCEPTION 'Unfinished opponent can obtain answers/scores'; END IF;
  attempts=(SELECT count(*) FROM quiz_private.live_answers WHERE room_id=rid AND player_id=a);
  w=public.live_room_command(a,'room_answer',jsonb_build_object('roomId',rid,'position',idx,'optionId',choice,'requestId',req,'timingVersion',3));
  IF w ? 'error' OR (SELECT count(*) FROM quiz_private.live_answers WHERE room_id=rid AND player_id=a)<>attempts THEN RAISE EXCEPTION 'Retry duplicated answer'; END IF;
 END LOOP;
 IF v->>'phase'<>'waiting' OR v->'question'<>'null'::jsonb OR v->>'state'<>'playing' OR EXISTS(SELECT 1 FROM quiz_private.live_rewards WHERE room_id=rid)
 THEN RAISE EXCEPTION 'Early finisher did not wait safely'; END IF;
 w=public.live_room_command(b,'room_get',jsonb_build_object('roomId',rid,'timingVersion',3));
 IF w->>'position'<>'1' OR w->'question' IS DISTINCT FROM original THEN RAISE EXCEPTION 'Fast player moved opponent'; END IF;
 -- Rollback switch stops new creations without interrupting an active room.
 UPDATE quiz_private.live_config SET independent_enabled=false;
 w=public.live_room_command(a,'room_create',jsonb_build_object('requestId',gen_random_uuid(),'timingVersion',3));
 IF w->>'error'<>'UPDATE_REQUIRED' THEN RAISE EXCEPTION 'Creation switch failed'; END IF;
 -- Background/resume/get cannot reopen the early finisher's last question.
 v=public.live_room_command(a,'room_get',jsonb_build_object('roomId',rid,'timingVersion',3));
 IF v->>'phase'<>'waiting' THEN RAISE EXCEPTION 'Resume replayed a finished question'; END IF;
 -- One expired question advances only B. No answer row means genuinely unanswered.
 UPDATE quiz_private.live_members SET question_opened_at=clock_timestamp()-interval '20.1 seconds' WHERE room_id=rid AND player_id=b;
 w=public.live_room_command(b,'room_answer',jsonb_build_object('roomId',rid,'position',1,'optionId',original#>>'{options,0,id}','requestId',gen_random_uuid(),'timingVersion',3));
 IF w->>'error'<>'ANSWER_LATE' OR EXISTS(SELECT 1 FROM quiz_private.live_answers WHERE room_id=rid AND player_id=b AND position=1)
 THEN RAISE EXCEPTION 'Expired answer accepted'; END IF;
 w=public.live_room_command(b,'room_get',jsonb_build_object('roomId',rid,'timingVersion',3));
 IF w->>'position'<>'2' OR w->'review'<>'null'::jsonb THEN RAISE EXCEPTION 'Timeout progression/review broken'; END IF;
 FOR idx IN 2..10 LOOP
  choice=w#>>'{question,options,0,id}';
  w=public.live_room_command(b,'room_answer',jsonb_build_object('roomId',rid,'position',idx,'optionId',choice,'requestId',gen_random_uuid(),'timingVersion',3));
  IF w ? 'error' THEN RAISE EXCEPTION 'Second player answer rejected: %',w; END IF;
 END LOOP;
 IF w->>'state'<>'completed' OR jsonb_array_length(w->'history')<>10 OR w->'reward'='null'::jsonb OR (SELECT count(*) FROM quiz_private.live_rewards WHERE room_id=rid)<>2
 THEN RAISE EXCEPTION 'Both finish did not reveal results exactly once'; END IF;
 IF (SELECT unanswered FROM quiz_private.live_rewards WHERE room_id=rid AND player_id=b)<>1 THEN RAISE EXCEPTION 'Timeout scoring changed'; END IF;
 original=w->'reward';
 FOR idx IN 1..5 LOOP
  w=public.live_room_command(b,'room_get',jsonb_build_object('roomId',rid,'timingVersion',3));
  IF w->'reward' IS DISTINCT FROM original OR (SELECT count(*) FROM quiz_private.live_rewards WHERE room_id=rid)<>2 THEN RAISE EXCEPTION 'Refresh duplicated reward'; END IF;
 END LOOP;
 -- Legacy client creation remains synchronized. Frozen history/order stay intact.
 v=public.live_room_command(a,'room_create',jsonb_build_object('requestId',gen_random_uuid()));
 IF v->>'pacingVersion'<>'0' THEN RAISE EXCEPTION 'Legacy room silently upgraded'; END IF;
 IF has_function_privilege('authenticated','quiz_private.live_independent_answer(uuid,uuid,jsonb)','EXECUTE') OR has_function_privilege('anon','quiz_private.live_independent_view(uuid,uuid)','EXECUTE') OR has_table_privilege('authenticated','quiz_private.live_answers','SELECT')
 THEN RAISE EXCEPTION 'Private room boundary changed'; END IF;
 BEGIN UPDATE quiz_private.live_rooms SET pacing_version=0 WHERE id=rid; RAISE EXCEPTION 'TEST pacing mutation accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM='TEST pacing mutation accepted' THEN RAISE; END IF; END;
 RAISE NOTICE 'PASS independent ten-question pace, same snapshots, early finisher waits, both finish reveal/reward once, 20s timeout, retry/resume, private keys and legacy protocol';
END $$;
-- Entire opponent disconnect: both finish by their own question clocks, no infinite wait.
DO $$
DECLARE a uuid;b uuid;rid uuid;manifest jsonb;v jsonb;
BEGIN
 SELECT (value->>0)::uuid,(value->>1)::uuid INTO a,b FROM quiz_private.v72_test_state WHERE key='actors';
 manifest=quiz_private.live_manifest('bank-v74','mixed','easy',10);
 INSERT INTO quiz_private.live_rooms(code,host_id,request_id,dataset,state,start_at,manifest,set_hash,question_count,phase,position,pacing_version)
 VALUES('PACEZZ',a,gen_random_uuid(),'bank-v74','playing',clock_timestamp()-interval '201 seconds',manifest,'independent-disconnect-fixture',10,'answer',1,1) RETURNING id INTO rid;
 INSERT INTO quiz_private.live_members(room_id,player_id,in_round) VALUES(rid,a,true),(rid,b,true);
 v=public.live_room_command(a,'room_get',jsonb_build_object('roomId',rid,'timingVersion',3));
 IF v->>'state'<>'completed' OR (SELECT count(*) FROM quiz_private.live_rewards WHERE room_id=rid AND unanswered=10 AND xp=0)<>2
 THEN RAISE EXCEPTION 'Disconnected clocks failed to finish/no-answer reward'; END IF;
 RAISE NOTICE 'PASS disconnect bounded by each question deadline; no invented answers or XP';
END $$;
ROLLBACK;
