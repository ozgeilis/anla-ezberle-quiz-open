// Emits SQL solely for the workflow's fresh disposable local Supabase container.
// Never pipe this into a hosted database. It deliberately resets only this new migration.
import { readFileSync } from "node:fs";
if (process.env.CI !== "true") throw Error("Disposable CI database only");
const migration = readFileSync(
  "supabase/migrations/20261223082414_default_open_player_rankings.sql",
  "utf8",
);
const rollback = readFileSync(
  "docs/journey-ranking-20261223/ROLLBACK-RANKING-DEFAULTS.sql",
  "utf8",
);
const a = "b87d0f4e-0000-4000-8000-000000000001",
  b = "b87d0f4e-0000-4000-8000-000000000002";
process.stdout.write(`
DROP TRIGGER ranking_defaults_note_choice ON quiz_private.player_profiles;
DROP FUNCTION quiz_private.ranking_defaults_note_choice();
DROP TABLE quiz_private.ranking_defaults_backup_20261223;
ALTER TABLE quiz_private.player_profiles ALTER COLUMN discoverable SET DEFAULT false;
ALTER TABLE quiz_private.player_profiles ALTER COLUMN leaderboard_opt_in SET DEFAULT false;
INSERT INTO auth.users(id,email_confirmed_at,is_anonymous) VALUES('${a}',now(),false),('${b}',now(),false);
INSERT INTO quiz_private.player_profiles(id,display_name,access_enabled) VALUES('${a}','Rollback A',true),('${b}','Rollback B',true);
${migration}
DO $$ BEGIN
 IF (SELECT count(*) FROM quiz_private.player_profiles WHERE id IN('${a}','${b}') AND discoverable AND leaderboard_opt_in) <> 2 THEN RAISE EXCEPTION 'Existing profile backfill failed'; END IF;
 IF (SELECT count(*) FROM quiz_private.ranking_defaults_backup_20261223 WHERE player_id IN('${a}','${b}') AND NOT discoverable AND NOT leaderboard_opt_in) <> 2 THEN RAISE EXCEPTION 'Original flags were not backed up'; END IF;
END $$;
UPDATE quiz_private.player_profiles SET leaderboard_opt_in=false WHERE id='${b}';
${rollback}
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM quiz_private.player_profiles WHERE id='${a}' AND (discoverable OR leaderboard_opt_in)) THEN RAISE EXCEPTION 'Unchanged profile was not restored'; END IF;
 IF NOT EXISTS(SELECT 1 FROM quiz_private.player_profiles WHERE id='${b}' AND discoverable AND NOT leaderboard_opt_in) THEN RAISE EXCEPTION 'Rollback overwrote later explicit preference'; END IF;
 IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='quiz_private' AND table_name='player_profiles' AND column_name IN('discoverable','leaderboard_opt_in') AND column_default <> 'false') THEN RAISE EXCEPTION 'Column defaults were not restored'; END IF;
END $$;
DELETE FROM auth.users WHERE id IN('${a}','${b}');
DROP TABLE quiz_private.ranking_defaults_backup_20261223;
${migration}
SELECT 'PASS: exact migration backfill, private backup, exact rollback and retained later choice' AS result;
`);
