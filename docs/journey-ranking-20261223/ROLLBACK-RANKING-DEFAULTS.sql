-- Only after the exact default-open migration has been applied and rollback approved.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
LOCK TABLE quiz_private.player_profiles IN SHARE ROW EXCLUSIVE MODE;
DROP TRIGGER ranking_defaults_note_choice ON quiz_private.player_profiles;
UPDATE quiz_private.player_profiles p SET discoverable=b.discoverable, leaderboard_opt_in=b.leaderboard_opt_in
FROM quiz_private.ranking_defaults_backup_20261223 b
WHERE p.id=b.player_id AND b.later_choice_at IS NULL;
ALTER TABLE quiz_private.player_profiles ALTER COLUMN discoverable SET DEFAULT false;
ALTER TABLE quiz_private.player_profiles ALTER COLUMN leaderboard_opt_in SET DEFAULT false;
DROP FUNCTION quiz_private.ranking_defaults_note_choice();
-- Retain the protected, erasure-cascading backup until rollout validation is closed.
COMMIT;
