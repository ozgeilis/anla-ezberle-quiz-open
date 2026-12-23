-- Applied to the hosted database on 23 December 2026 with the owner's approval.
BEGIN;
-- Every account gets a username, so nobody's verified results stay unlisted.
-- Players can replace it at any time in Profile Details; chosen names are never touched.
-- Listing still requires a verified account and at least one completed online game.
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE quiz_private.player_profiles IN ACCESS EXCLUSIVE MODE;

CREATE FUNCTION quiz_private.assign_default_username() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE candidate text;
BEGIN
  IF NEW.username IS NOT NULL THEN RETURN NEW; END IF;
  FOR attempt IN 1..20 LOOP
    candidate := 'oyuncu_' || lpad(floor(random() * 1000000)::integer::text, 6, '0');
    IF NOT EXISTS (SELECT 1 FROM quiz_private.player_profiles WHERE lower(username) = candidate) THEN
      NEW.username := candidate;
      RETURN NEW;
    END IF;
  END LOOP;
  -- Never block an account from being created over a name; it can be chosen later.
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION quiz_private.assign_default_username() FROM PUBLIC, anon, authenticated;
-- New accounts only: a later update that clears a name keeps its own meaning.
CREATE TRIGGER assign_default_username BEFORE INSERT ON quiz_private.player_profiles
FOR EACH ROW EXECUTE FUNCTION quiz_private.assign_default_username();

-- One row at a time, so each new name sees the ones given before it.
DO $$
DECLARE player uuid; candidate text;
BEGIN
  FOR player IN SELECT id FROM quiz_private.player_profiles WHERE username IS NULL AND access_enabled ORDER BY id LOOP
    LOOP
      candidate := 'oyuncu_' || lpad(floor(random() * 1000000)::integer::text, 6, '0');
      EXIT WHEN NOT EXISTS (SELECT 1 FROM quiz_private.player_profiles WHERE lower(username) = candidate);
    END LOOP;
    UPDATE quiz_private.player_profiles SET username = candidate WHERE id = player AND username IS NULL;
  END LOOP;
END;
$$;
COMMIT;
