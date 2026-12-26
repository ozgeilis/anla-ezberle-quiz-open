-- Owner-requested default-open avatar rankings. Applied to the hosted database on 23 December 2026 with the owner's approval.
-- Source scores/XP, access/auth gates, account identities and public DTO remain unchanged.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
-- Taken once, up front: upgrading a weaker lock later deadlocked with live traffic.
LOCK TABLE quiz_private.player_profiles IN ACCESS EXCLUSIVE MODE;

CREATE TABLE quiz_private.ranking_defaults_backup_20261223 (
  player_id uuid PRIMARY KEY REFERENCES quiz_private.player_profiles(id) ON DELETE CASCADE,
  discoverable boolean NOT NULL,
  leaderboard_opt_in boolean NOT NULL,
  later_choice_at timestamptz
);
ALTER TABLE quiz_private.ranking_defaults_backup_20261223 ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_private.ranking_defaults_backup_20261223 FORCE ROW LEVEL SECURITY;
REVOKE ALL ON quiz_private.ranking_defaults_backup_20261223 FROM PUBLIC, anon, authenticated;

INSERT INTO quiz_private.ranking_defaults_backup_20261223(player_id, discoverable, leaderboard_opt_in)
SELECT id, discoverable, leaderboard_opt_in FROM quiz_private.player_profiles
WHERE access_enabled AND (NOT discoverable OR NOT leaderboard_opt_in);

ALTER TABLE quiz_private.player_profiles ALTER COLUMN discoverable SET DEFAULT true;
ALTER TABLE quiz_private.player_profiles ALTER COLUMN leaderboard_opt_in SET DEFAULT true;
UPDATE quiz_private.player_profiles SET discoverable=true, leaderboard_opt_in=true
WHERE id IN (SELECT player_id FROM quiz_private.ranking_defaults_backup_20261223);

-- Later choices (including an explicit re-save) must survive a rollback.
-- Private trigger only; called through existing authenticated profile commands.
CREATE FUNCTION quiz_private.ranking_defaults_note_choice() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE quiz_private.ranking_defaults_backup_20261223 SET later_choice_at=clock_timestamp()
  WHERE player_id=NEW.id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION quiz_private.ranking_defaults_note_choice() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER ranking_defaults_note_choice AFTER UPDATE OF discoverable, leaderboard_opt_in
ON quiz_private.player_profiles FOR EACH ROW EXECUTE FUNCTION quiz_private.ranking_defaults_note_choice();

-- Global visibility still requires a verified account, username and a completed server game.
-- The existing explicit opt-out and account-deletion cascade remain available.
COMMIT;
