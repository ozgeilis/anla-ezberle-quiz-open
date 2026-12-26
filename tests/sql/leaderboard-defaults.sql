-- Synthetic local DB only. Must never be run against a hosted database.
BEGIN;
DO $$ DECLARE a uuid:=gen_random_uuid(); p quiz_private.player_profiles; BEGIN
  INSERT INTO auth.users(id,email_confirmed_at,is_anonymous) VALUES(a,now(),false);
  INSERT INTO quiz_private.player_profiles(id,display_name,access_enabled) VALUES(a,'Default Test',true) RETURNING * INTO p;
  IF NOT p.discoverable OR NOT p.leaderboard_opt_in THEN RAISE EXCEPTION 'New profile defaults are not open'; END IF;
  IF EXISTS(SELECT 1 FROM quiz_private.leaderboard_eligible(a,'global') WHERE id=a) THEN RAISE EXCEPTION 'Missing username/game must not appear'; END IF;
  INSERT INTO quiz_private.ranking_defaults_backup_20261223(player_id,discoverable,leaderboard_opt_in) VALUES(a,false,false);
  UPDATE quiz_private.player_profiles SET discoverable=true WHERE id=a;
  IF NOT EXISTS(SELECT 1 FROM quiz_private.ranking_defaults_backup_20261223 WHERE player_id=a AND later_choice_at IS NOT NULL) THEN RAISE EXCEPTION 'Later explicit choice was not tracked'; END IF;
  UPDATE quiz_private.player_profiles SET leaderboard_opt_in=false WHERE id=a;
  IF (SELECT leaderboard_opt_in FROM quiz_private.player_profiles WHERE id=a) THEN RAISE EXCEPTION 'Opt-out no longer works'; END IF;
  IF has_table_privilege('authenticated','quiz_private.ranking_defaults_backup_20261223','SELECT') OR has_table_privilege('anon','quiz_private.ranking_defaults_backup_20261223','SELECT') THEN RAISE EXCEPTION 'Private backup exposed'; END IF;
  IF has_function_privilege('authenticated','quiz_private.ranking_defaults_note_choice()','EXECUTE') THEN RAISE EXCEPTION 'Private trigger callable'; END IF;
  DELETE FROM auth.users WHERE id=a;
  IF EXISTS(SELECT 1 FROM quiz_private.ranking_defaults_backup_20261223 WHERE player_id=a) THEN RAISE EXCEPTION 'Account erasure left backup identity'; END IF;
END $$;
SELECT 'PASS: defaults, existing gates, explicit choice/opt-out, private backup and erasure cascade' AS result;
ROLLBACK;
