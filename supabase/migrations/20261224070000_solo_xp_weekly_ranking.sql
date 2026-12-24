-- Solo XP in the rankings and a weekly board. NOT APPLIED to the hosted database:
-- requires the owner's explicit approval, together with the online-duel function.
-- Existing ledgers, awards, profiles and matches are unchanged.
--
-- Solo rounds are played offline, so their XP is reported by the device and is
-- limited here rather than verified: ten questions a round, a daily ceiling and
-- one ceiling for everything played before the account's first sync.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
DO $$ BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='public.player_leaderboard_command(uuid,text,jsonb)'::regprocedure)<>'495889609409a808183cd4b7d674f83e'
 OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='quiz_private.social_player(uuid)'::regprocedure)<>'a09a00ecffb90a7ad5956ae97a4987d2' THEN
  RAISE EXCEPTION 'Ranking source drift; review before deployment';
 END IF;
END $$;

CREATE TABLE quiz_private.solo_rewards(
 player_id uuid NOT NULL REFERENCES quiz_private.player_profiles(id) ON DELETE CASCADE,
 round_id text NOT NULL CHECK(round_id ~ '^(quiz-[A-Za-z0-9_-]{5,100}|quest-[0-9]{5})$'),
 xp integer NOT NULL CHECK(xp BETWEEN 0 AND 100 AND xp%10=0),
 is_game boolean GENERATED ALWAYS AS(round_id LIKE 'quiz-%') STORED,
 completed_at timestamptz NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(player_id,round_id)
);
-- One phone, two accounts: a round counts for the first account that reports it.
CREATE UNIQUE INDEX solo_rewards_round_once ON quiz_private.solo_rewards(round_id) WHERE is_game;
CREATE INDEX solo_rewards_week_idx ON quiz_private.solo_rewards(completed_at) INCLUDE(player_id,xp);
CREATE INDEX score_ledger_week_idx ON quiz_private.score_ledger(recorded_at);
CREATE INDEX live_rewards_week_idx ON quiz_private.live_rewards(recorded_at);
CREATE TABLE quiz_private.solo_sync_state(
 player_id uuid PRIMARY KEY REFERENCES quiz_private.player_profiles(id) ON DELETE CASCADE,
 first_sync_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 window_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 calls integer NOT NULL DEFAULT 0
);
DO $$ DECLARE t text;BEGIN
 FOREACH t IN ARRAY ARRAY['solo_rewards','solo_sync_state'] LOOP
  EXECUTE format('ALTER TABLE quiz_private.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('ALTER TABLE quiz_private.%I FORCE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON quiz_private.%I FROM public,anon,authenticated',t);
 END LOOP;
END $$;

-- The projection stays a rebuildable sum of its sources.
ALTER TABLE quiz_private.leaderboard_projection
 ADD COLUMN solo_xp bigint NOT NULL DEFAULT 0 CHECK(solo_xp>=0),
 ADD COLUMN solo_games bigint NOT NULL DEFAULT 0 CHECK(solo_games>=0);
ALTER TABLE quiz_private.leaderboard_projection DROP COLUMN xp, DROP COLUMN games;
ALTER TABLE quiz_private.leaderboard_projection
 ADD COLUMN xp bigint GENERATED ALWAYS AS(duel_points/10+live_xp+solo_xp) STORED,
 ADD COLUMN games bigint GENERATED ALWAYS AS(duel_games+live_games+solo_games) STORED;
CREATE INDEX leaderboard_order_idx ON quiz_private.leaderboard_projection(xp DESC,games DESC,player_id);

-- Level and XP on a public card count the same sources as the ranking.
DO $$ DECLARE definition text;needle constant text:='coalesce((SELECT sum(xp) FROM quiz_private.live_rewards WHERE player_id=p.id),0) xp';BEGIN
 SELECT pg_get_functiondef('quiz_private.social_player(uuid)'::regprocedure) INTO definition;
 IF (length(definition)-length(replace(definition,needle,'')))/length(needle)<>1 THEN RAISE EXCEPTION 'social_player XP expression drift';END IF;
 EXECUTE replace(definition,needle,'coalesce((SELECT sum(xp) FROM quiz_private.live_rewards WHERE player_id=p.id),0)+coalesce((SELECT solo_xp FROM quiz_private.leaderboard_projection WHERE player_id=p.id),0) xp');
END $$;

-- Weeks run from Monday 00:00 in Istanbul, like the daily quiz day.
CREATE FUNCTION quiz_private.ranking_week_start(moment timestamptz) RETURNS timestamptz LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT date_trunc('week',moment AT TIME ZONE 'Europe/Istanbul') AT TIME ZONE 'Europe/Istanbul'
$$;
CREATE FUNCTION quiz_private.ranking_week_totals(since timestamptz) RETURNS TABLE(player_id uuid,xp bigint,games bigint) LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT s.player_id,(sum(s.points)/10+sum(s.earned))::bigint,sum(s.played)::bigint FROM(
  SELECT player_id,score::bigint points,0::bigint earned,1 played FROM quiz_private.score_ledger WHERE recorded_at>=since
  UNION ALL SELECT player_id,0,xp,1 FROM quiz_private.live_rewards WHERE recorded_at>=since
  UNION ALL SELECT player_id,0,xp,CASE WHEN is_game THEN 1 ELSE 0 END FROM quiz_private.solo_rewards WHERE completed_at>=since
 ) s GROUP BY s.player_id
$$;
-- Same visibility gates as the all-time list; only the points differ.
CREATE FUNCTION quiz_private.leaderboard_eligible_week(actor uuid,scope text,since timestamptz)
RETURNS TABLE(id uuid,xp bigint,games bigint) LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT e.id,w.xp,w.games FROM quiz_private.leaderboard_eligible(actor,scope) e JOIN quiz_private.ranking_week_totals(since) w ON w.player_id=e.id WHERE w.games>0
$$;
REVOKE ALL ON FUNCTION quiz_private.ranking_week_start(timestamptz),quiz_private.ranking_week_totals(timestamptz),quiz_private.leaderboard_eligible_week(uuid,text,timestamptz) FROM public,anon,authenticated;

CREATE OR REPLACE FUNCTION public.player_leaderboard_command(actor uuid,operation text,body jsonb DEFAULT '{}'::jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p quiz_private.player_profiles;scope text;lim integer;cursor_xp bigint;cursor_games bigint;cursor_id uuid;calls integer;result jsonb;allowed_keys text[];period text;since timestamptz;
BEGIN
 IF actor IS NULL OR jsonb_typeof(body) IS DISTINCT FROM 'object' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 SELECT * INTO p FROM quiz_private.player_profiles WHERE id=actor;
 IF NOT FOUND OR NOT p.access_enabled THEN RETURN quiz_private.failure('CLOSED_TEST_ONLY',403);END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=actor AND email_confirmed_at IS NOT NULL AND NOT is_anonymous AND deleted_at IS NULL AND (banned_until IS NULL OR banned_until<=now())) THEN RETURN quiz_private.failure('SIGN_IN_REQUIRED',401);END IF;
 IF NOT(SELECT enabled FROM quiz_private.leaderboard_config WHERE singleton) THEN RETURN quiz_private.failure('LEADERBOARD_NOT_READY',503);END IF;
 INSERT INTO quiz_private.leaderboard_limits VALUES(actor,clock_timestamp(),1) ON CONFLICT(player_id) DO UPDATE
 SET window_at=CASE WHEN quiz_private.leaderboard_limits.window_at<clock_timestamp()-interval '1 minute' THEN clock_timestamp() ELSE quiz_private.leaderboard_limits.window_at END,
 calls=CASE WHEN quiz_private.leaderboard_limits.window_at<clock_timestamp()-interval '1 minute' THEN 1 ELSE quiz_private.leaderboard_limits.calls+1 END RETURNING leaderboard_limits.calls INTO calls;
 IF calls>30 THEN RETURN quiz_private.failure('RATE_LIMIT',429);END IF;
 allowed_keys=CASE operation WHEN 'leaderboard' THEN ARRAY['scope','limit','cursor','period'] WHEN 'leaderboard_settings' THEN ARRAY['enabled'] WHEN 'leaderboard_self' THEN ARRAY[]::text[] END;
 IF allowed_keys IS NULL OR EXISTS(SELECT 1 FROM jsonb_object_keys(body) k WHERE NOT(k=ANY(allowed_keys))) THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 IF operation='leaderboard_settings' THEN
  IF jsonb_typeof(body->'enabled') IS DISTINCT FROM 'boolean' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  IF (body->>'enabled')::boolean AND p.username IS NULL THEN RETURN quiz_private.failure('USERNAME_REQUIRED');END IF;
  UPDATE quiz_private.player_profiles SET leaderboard_opt_in=(body->>'enabled')::boolean WHERE id=actor RETURNING * INTO p;
  RETURN jsonb_build_object('saved',true,'optIn',p.leaderboard_opt_in);
 END IF;
 scope=coalesce(body->>'scope','global');
 IF scope NOT IN('global','friends') OR (body ? 'scope' AND jsonb_typeof(body->'scope')<>'string') THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 period=coalesce(body->>'period','all');
 IF period NOT IN('all','week') OR (body ? 'period' AND jsonb_typeof(body->'period')<>'string') THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 since=quiz_private.ranking_week_start(clock_timestamp());
 lim=coalesce((body->>'limit')::integer,50);
 IF lim<1 OR lim>50 OR (body ? 'limit' AND (jsonb_typeof(body->'limit')<>'number' OR (body->>'limit')!~'^[0-9]+$')) THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 IF body ? 'cursor' THEN
  IF jsonb_typeof(body->'cursor') IS DISTINCT FROM 'object' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  IF (SELECT count(*) FROM jsonb_object_keys(body->'cursor'))<>3 OR NOT(body->'cursor' ?& ARRAY['xp','games','id']) OR (body->'cursor'->>'xp')!~'^[0-9]+$' OR(body->'cursor'->>'games')!~'^[0-9]+$' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  cursor_xp=(body->'cursor'->>'xp')::bigint;cursor_games=(body->'cursor'->>'games')::bigint;cursor_id=(body->'cursor'->>'id')::uuid;
  IF cursor_xp IS NULL OR cursor_games IS NULL OR cursor_id IS NULL OR cursor_xp>9007199254740991 OR cursor_games>9007199254740991 THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 END IF;
 WITH eligible AS MATERIALIZED(
  SELECT * FROM quiz_private.leaderboard_eligible(actor,scope) WHERE period='all'
  UNION ALL SELECT * FROM quiz_private.leaderboard_eligible_week(actor,scope,since) WHERE period='week'),
 mine AS(
  SELECT s.xp,s.games FROM quiz_private.leaderboard_projection s WHERE period='all' AND s.player_id=actor
  UNION ALL SELECT w.xp,w.games FROM quiz_private.ranking_week_totals(since) w WHERE period='week' AND w.player_id=actor),
 page AS MATERIALIZED(SELECT * FROM eligible e WHERE cursor_id IS NULL OR e.xp<cursor_xp OR(e.xp=cursor_xp AND e.games<cursor_games)OR(e.xp=cursor_xp AND e.games=cursor_games AND e.id>cursor_id) ORDER BY xp DESC,games DESC,id LIMIT lim+1),
 shown AS MATERIALIZED(SELECT * FROM page ORDER BY xp DESC,games DESC,id LIMIT lim),
 first_shown AS(SELECT * FROM shown ORDER BY xp DESC,games DESC,id LIMIT 1),
 ranked AS(SELECT e.*,row_number() OVER(ORDER BY e.xp DESC,e.games DESC,e.id)+(SELECT count(*) FROM eligible x CROSS JOIN first_shown f WHERE x.xp>f.xp OR(x.xp=f.xp AND x.games>f.games)OR(x.xp=f.xp AND x.games=f.games AND x.id<f.id)) rank FROM shown e),
 own AS(SELECT e.*,1+(SELECT count(*) FROM eligible x WHERE x.xp>e.xp OR(x.xp=e.xp AND x.games>e.games)OR(x.xp=e.xp AND x.games=e.games AND x.id<e.id)) rank FROM eligible e WHERE e.id=actor)
 SELECT jsonb_build_object('entries',CASE WHEN operation='leaderboard_self' THEN '[]'::jsonb ELSE coalesce((SELECT jsonb_agg(jsonb_build_object('rank',rank,'games',games,'xp',xp,'player',quiz_private.social_player(id)) ORDER BY rank) FROM ranked),'[]'::jsonb) END,
 'nextCursor',CASE WHEN operation<>'leaderboard_self' AND(SELECT count(*) FROM page)>lim THEN(SELECT jsonb_build_object('xp',xp,'games',games,'id',id) FROM shown ORDER BY xp,games,id DESC LIMIT 1) END,
 'self',jsonb_build_object('optIn',p.leaderboard_opt_in,'discoverable',p.discoverable,'username',p.username,'xp',coalesce((SELECT xp FROM mine),0),'games',coalesce((SELECT games FROM mine),0),'entry',(SELECT jsonb_build_object('rank',rank,'games',games,'xp',xp,'player',quiz_private.social_player(id)) FROM own)),
 'asOf',clock_timestamp(),'scope',scope,'period',period,'weekEndsAt',since+interval '7 days') INTO result;
 RETURN result;
EXCEPTION WHEN invalid_text_representation OR numeric_value_out_of_range THEN RETURN quiz_private.failure('INVALID_REQUEST');
END $$;

CREATE FUNCTION public.player_solo_command(actor uuid,operation text,body jsonb DEFAULT '{}'::jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE state quiz_private.solo_sync_state;item jsonb;round_key text;claimed integer;done timestamptz;granted integer;
 day_start timestamptz;day_left bigint;past_left bigint;new_xp bigint:=0;new_games bigint:=0;t timestamptz:=clock_timestamp();
 day_cap constant integer:=5000;past_cap constant integer:=20000;
BEGIN
 IF actor IS NULL OR operation IS DISTINCT FROM 'solo_sync' OR jsonb_typeof(body) IS DISTINCT FROM 'object' OR jsonb_typeof(body->'rounds') IS DISTINCT FROM 'array'
  OR (SELECT count(*) FROM jsonb_object_keys(body))<>1 THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 IF jsonb_array_length(body->'rounds') NOT BETWEEN 1 AND 50 THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 IF NOT EXISTS(SELECT 1 FROM quiz_private.player_profiles WHERE id=actor AND access_enabled) THEN RETURN quiz_private.failure('CLOSED_TEST_ONLY',403);END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=actor AND email_confirmed_at IS NOT NULL AND NOT is_anonymous AND deleted_at IS NULL AND (banned_until IS NULL OR banned_until<=now())) THEN RETURN quiz_private.failure('SIGN_IN_REQUIRED',401);END IF;
 -- The row lock also serializes two devices of the same player.
 INSERT INTO quiz_private.solo_sync_state AS s(player_id,calls) VALUES(actor,1) ON CONFLICT(player_id) DO UPDATE
 SET calls=CASE WHEN s.window_at<t-interval '1 minute' THEN 1 ELSE s.calls+1 END,window_at=CASE WHEN s.window_at<t-interval '1 minute' THEN t ELSE s.window_at END RETURNING * INTO state;
 IF state.calls>20 THEN RETURN quiz_private.failure('RATE_LIMIT',429);END IF;
 SELECT past_cap-coalesce(sum(xp),0) INTO past_left FROM quiz_private.solo_rewards WHERE player_id=actor AND completed_at<state.first_sync_at;
 FOR item IN SELECT value FROM jsonb_array_elements(body->'rounds') LOOP
  IF jsonb_typeof(item) IS DISTINCT FROM 'array' OR jsonb_array_length(item)<>3 OR jsonb_typeof(item->0)<>'string' OR jsonb_typeof(item->1)<>'number' OR jsonb_typeof(item->2)<>'number'
   OR (item->>0)!~'^(quiz-[A-Za-z0-9_-]{5,100}|quest-[0-9]{5})$' OR (item->>1)!~'^[0-9]{1,3}$' OR (item->>2)!~'^[0-9]{13}$' THEN RAISE invalid_parameter_value;END IF;
  round_key=item->>0;claimed=(item->>1)::integer;
  IF claimed>100 OR claimed%10<>0 OR (round_key LIKE 'quest-%' AND claimed<>50) THEN RAISE invalid_parameter_value;END IF;
  -- A phone clock that runs ahead must not carry a round into next week.
  done=least(to_timestamp((item->>2)::bigint/1000.0),t);
  CONTINUE WHEN EXISTS(SELECT 1 FROM quiz_private.solo_rewards WHERE player_id=actor AND round_id=round_key);
  day_start=date_trunc('day',done AT TIME ZONE 'Europe/Istanbul') AT TIME ZONE 'Europe/Istanbul';
  SELECT day_cap-coalesce(sum(xp),0) INTO day_left FROM quiz_private.solo_rewards WHERE player_id=actor AND completed_at>=day_start AND completed_at<day_start+interval '1 day';
  granted=greatest(0,least(claimed,day_left,CASE WHEN done<state.first_sync_at THEN past_left ELSE claimed END));
  granted=granted-granted%10;
  INSERT INTO quiz_private.solo_rewards(player_id,round_id,xp,completed_at) VALUES(actor,round_key,granted,done) ON CONFLICT DO NOTHING;
  IF FOUND THEN
   new_xp=new_xp+granted;
   IF round_key LIKE 'quiz-%' THEN new_games=new_games+1;END IF;
   IF done<state.first_sync_at THEN past_left=past_left-granted;END IF;
  END IF;
 END LOOP;
 INSERT INTO quiz_private.leaderboard_projection AS p(player_id,solo_xp,solo_games) VALUES(actor,new_xp,new_games)
 ON CONFLICT(player_id) DO UPDATE SET solo_xp=p.solo_xp+excluded.solo_xp,solo_games=p.solo_games+excluded.solo_games;
 RETURN jsonb_build_object('synced',true,'xp',(SELECT xp FROM quiz_private.leaderboard_projection WHERE player_id=actor));
EXCEPTION WHEN invalid_parameter_value OR invalid_text_representation OR numeric_value_out_of_range OR datetime_field_overflow THEN RETURN quiz_private.failure('INVALID_REQUEST');
END $$;
REVOKE ALL ON FUNCTION public.player_solo_command(uuid,text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.player_solo_command(uuid,text,jsonb) TO service_role;
NOTIFY pgrst, 'reload schema';
COMMIT;
