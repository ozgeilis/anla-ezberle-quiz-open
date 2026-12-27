-- Solo XP sync and the weekly board. Synthetic local DB only; always rolled back.
BEGIN;
CREATE TEMP TABLE sw(i integer PRIMARY KEY,id uuid DEFAULT gen_random_uuid());
INSERT INTO sw(i) SELECT generate_series(1,3);
INSERT INTO auth.users(id,email_confirmed_at,is_anonymous) SELECT id,now(),false FROM sw;
INSERT INTO quiz_private.player_profiles(id,display_name,username,access_enabled,discoverable,leaderboard_opt_in)
SELECT id,'Hafta Test '||i,'week_'||replace(id::text,'-','')::varchar(12),true,true,true FROM sw;
UPDATE quiz_private.leaderboard_config SET enabled=true;
CREATE FUNCTION pg_temp.ms(t timestamptz) RETURNS bigint LANGUAGE sql AS 'SELECT (extract(epoch FROM t)*1000)::bigint';
CREATE FUNCTION pg_temp.sync(actor uuid,rounds jsonb) RETURNS jsonb LANGUAGE sql AS $$SELECT public.player_solo_command(actor,'solo_sync',jsonb_build_object('rounds',rounds))$$;
DO $$DECLARE a uuid;b uuid;c uuid;r jsonb;week timestamptz:=quiz_private.ranking_week_start(clock_timestamp());rounds jsonb;n integer;BEGIN
 SELECT id INTO a FROM sw WHERE i=1;SELECT id INTO b FROM sw WHERE i=2;SELECT id INTO c FROM sw WHERE i=3;
 IF extract(isodow FROM week AT TIME ZONE 'Europe/Istanbul')<>1 OR (week AT TIME ZONE 'Europe/Istanbul')::time<>'00:00' THEN RAISE EXCEPTION 'Week start';END IF;
 -- 300 XP last week, 100 this week, plus one daily-quest bonus.
 rounds=jsonb_build_array(jsonb_build_array('quiz-old-00001',100,pg_temp.ms(week-interval '1 day')),jsonb_build_array('quiz-old-00002',100,pg_temp.ms(week-interval '1 day')),
  jsonb_build_array('quiz-old-00003',100,pg_temp.ms(week-interval '1 second')),jsonb_build_array('quiz-new-00001',100,pg_temp.ms(week)),jsonb_build_array('quest-20811',50,pg_temp.ms(week-interval '1 day')));
 r=pg_temp.sync(a,rounds);
 IF r->>'synced'<>'true' OR (r->>'xp')::int<>450 THEN RAISE EXCEPTION 'First sync %',r;END IF;
 IF (pg_temp.sync(a,rounds)->>'xp')::int<>450 THEN RAISE EXCEPTION 'Replay credited twice';END IF;
 IF (pg_temp.sync(b,rounds)->>'xp')::int<>50 THEN RAISE EXCEPTION 'Same phone rounds credited to a second account';END IF;
 PERFORM pg_temp.sync(b,jsonb_build_array(jsonb_build_array('quiz-bbb-00001',100,pg_temp.ms(clock_timestamp())),jsonb_build_array('quiz-bbb-00002',100,pg_temp.ms(clock_timestamp()+interval '30 days'))));
 IF (SELECT max(completed_at) FROM quiz_private.solo_rewards WHERE player_id=b)>clock_timestamp() THEN RAISE EXCEPTION 'Future clock accepted';END IF;
 r=public.player_leaderboard_command(a,'leaderboard','{}');
 IF r->'entries'->0->'player'->>'id'<>a::text OR (r->'entries'->0->>'xp')::int<>450 OR (r->'entries'->0->'player'->>'xp')::int<>450 OR (r->'self'->>'xp')::int<>450 OR (r->'self'->>'games')::int<>4 THEN RAISE EXCEPTION 'All time %',r;END IF;
 r=public.player_leaderboard_command(a,'leaderboard','{"period":"week"}');
 IF r->'entries'->0->'player'->>'id'<>b::text OR (r->'entries'->0->>'xp')::int<>200 OR (r->'self'->>'xp')::int<>100 OR (r->'self'->'entry'->>'rank')::int<>2 THEN RAISE EXCEPTION 'Week %',r;END IF;
 IF jsonb_array_length(r->'entries')<>2 OR (r->>'weekEndsAt')::timestamptz<>week+interval '7 days' THEN RAISE EXCEPTION 'Week shape';END IF;
 IF public.player_leaderboard_command(a,'leaderboard','{"period":"month"}')->>'error'<>'INVALID_REQUEST' THEN RAISE EXCEPTION 'Period validation';END IF;
 -- Pages of the weekly board use weekly points.
 r=public.player_leaderboard_command(a,'leaderboard','{"period":"week","limit":1}');
 r=public.player_leaderboard_command(a,'leaderboard',jsonb_build_object('period','week','limit',1,'cursor',r->'nextCursor'));
 IF r->'entries'->0->'player'->>'id'<>a::text OR (r->'entries'->0->>'rank')::int<>2 THEN RAISE EXCEPTION 'Week page';END IF;
 -- Whole request is refused when one row is malformed.
 FOR rounds IN SELECT v FROM(VALUES('[]'::jsonb),('[["quiz-x",10,1790000000000]]'),('[["quiz-bad-0001",110,1790000000000]]'),('[["quiz-bad-0001",15,1790000000000]]'),('[["quiz-bad-0001",-10,1790000000000]]'),('[["quest-20000",40,1790000000000]]'),('[["quiz-bad-0001",10,1]]'),('[["quiz-bad-0001",10]]'),('[["quiz-ok-000001",10,1790000000000],{"id":1}]'),('[["quiz-bad-0001","10",1790000000000]]'))t(v) LOOP
  IF pg_temp.sync(c,rounds)->>'error' IS DISTINCT FROM 'INVALID_REQUEST' THEN RAISE EXCEPTION 'Accepted %',rounds;END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM quiz_private.solo_rewards WHERE player_id=c) THEN RAISE EXCEPTION 'Partial write';END IF;
 IF public.player_solo_command(c,'solo_sync','{"rounds":[],"actor":"x"}')->>'error'<>'INVALID_REQUEST' OR public.player_solo_command(gen_random_uuid(),'solo_sync','{"rounds":[["quiz-ok-000001",10,1790000000000]]}')->>'error'<>'CLOSED_TEST_ONLY' THEN RAISE EXCEPTION 'Gate';END IF;
 -- Daily ceiling, then the ceiling for rounds older than the first sync.
 UPDATE quiz_private.solo_sync_state SET calls=0;
 FOR n IN 1..12 LOOP
  UPDATE quiz_private.solo_sync_state SET calls=0 WHERE player_id=c;
  SELECT jsonb_agg(jsonb_build_array('quiz-cap-'||n||'-'||lpad(k::text,5,'0'),100,pg_temp.ms(week-interval '60 days'+n*interval '1 day'+interval '1 hour'))) INTO rounds FROM generate_series(1,50) k;
  r=pg_temp.sync(c,rounds);IF n=1 AND (r->>'xp')::int<>5000 THEN RAISE EXCEPTION 'Day cap setup %',r;END IF;
  IF n=1 THEN SELECT jsonb_agg(jsonb_build_array('quiz-cap-x-'||lpad(k::text,5,'0'),100,pg_temp.ms(week-interval '59 days'+interval '2 hour'))) INTO rounds FROM generate_series(1,5) k;
   IF (pg_temp.sync(c,rounds)->>'xp')::int<>5000 THEN RAISE EXCEPTION 'Daily ceiling';END IF;END IF;
 END LOOP;
 IF (SELECT solo_xp FROM quiz_private.leaderboard_projection WHERE player_id=c)<>20000 THEN RAISE EXCEPTION 'Import ceiling';END IF;
 IF (SELECT p.solo_xp FROM quiz_private.leaderboard_projection p WHERE player_id=c)<>(SELECT sum(xp) FROM quiz_private.solo_rewards WHERE player_id=c) THEN RAISE EXCEPTION 'Projection differs from its source';END IF;
 IF public.player_leaderboard_command(c,'leaderboard','{"period":"week"}')->'self'->'entry'<>'null'::jsonb THEN RAISE EXCEPTION 'No weekly game, no weekly place';END IF;
 UPDATE quiz_private.solo_sync_state SET calls=20,window_at=clock_timestamp() WHERE player_id=c;
 IF pg_temp.sync(c,'[["quiz-ok-000001",10,1790000000000]]')->>'error'<>'RATE_LIMIT' THEN RAISE EXCEPTION 'No quota';END IF;
 UPDATE quiz_private.player_profiles SET leaderboard_opt_in=false WHERE id=b;
 IF public.player_leaderboard_command(a,'leaderboard','{"period":"week"}')->'entries'->0->'player'->>'id'<>a::text THEN RAISE EXCEPTION 'Weekly privacy gate';END IF;
 IF has_function_privilege('authenticated','public.player_solo_command(uuid,text,jsonb)','execute') OR has_function_privilege('anon','public.player_solo_command(uuid,text,jsonb)','execute') OR has_table_privilege('authenticated','quiz_private.solo_rewards','select') THEN RAISE EXCEPTION 'Client access';END IF;
 DELETE FROM quiz_private.player_profiles WHERE id=a;
 IF EXISTS(SELECT 1 FROM quiz_private.solo_rewards WHERE player_id=a) OR EXISTS(SELECT 1 FROM quiz_private.solo_sync_state WHERE player_id=a) THEN RAISE EXCEPTION 'Erasure left solo rounds';END IF;
END $$;
SELECT 'PASS: solo sync, replay, ceilings, weekly board, privacy gates and erasure' AS result;
ROLLBACK;
