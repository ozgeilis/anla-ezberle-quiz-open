-- Prepared locally only. Hosted application requires separate explicit approval.
-- Preserve the complete function, owner, ACL, search_path, grading and reveal logic.
DO $localization_scope$
DECLARE definition text;
BEGIN
  SELECT pg_get_functiondef('quiz_private.live_view(uuid,uuid)'::regprocedure)
    INTO definition;
  IF encode(extensions.digest(definition,'sha256'),'hex') = 'dde2e653dcef5b2f5a4aaebf695c4b8bf04f9237035cc79686d31f2a15082dda' THEN RETURN; END IF;
  IF encode(extensions.digest(definition,'sha256'),'hex') <> '81f54e92fe90043c641fcb83c35d4101c79368f4de742d82a80c416d424d3db6' THEN
    RAISE EXCEPTION 'live_view source drift: stop and review; nothing was changed';
  END IF;
  definition := replace(definition, 'RETURN jsonb_build_object(''id'',r.id,''code'',r.code,', 'RETURN jsonb_build_object(''id'',r.id,''contentScope'',r.dataset,''code'',r.code,');
  IF encode(extensions.digest(definition,'sha256'),'hex') <> 'dde2e653dcef5b2f5a4aaebf695c4b8bf04f9237035cc79686d31f2a15082dda' THEN
    RAISE EXCEPTION 'Unexpected live_view replacement';
  END IF;
  EXECUTE definition;
END;
$localization_scope$;
