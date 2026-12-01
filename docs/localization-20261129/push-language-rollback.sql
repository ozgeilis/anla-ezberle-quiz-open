-- Exact inverse API restoration only. Retain the private language column/preferences.
DO $push_language_rollback$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.push_settings(text,jsonb)'::regprocedure) INTO definition;
 IF encode(extensions.digest(definition,'sha256'),'hex') NOT IN ('5ef9d0e9704a9ebeade7c9d554d61689902b812f28f659ea78685e1600c0097f','677a03eed58508d0f08a90b70c026937d30f7ee8731d28ab53502e30155f0a67') THEN RAISE EXCEPTION 'Push rollback source drift'; END IF;
 IF encode(extensions.digest(definition,'sha256'),'hex')='677a03eed58508d0f08a90b70c026937d30f7ee8731d28ab53502e30155f0a67' THEN
  definition := replace(definition,'k NOT IN(''deviceId'',''token'',''platform'',''language'')','k NOT IN(''deviceId'',''token'',''platform'')');
  definition := replace(definition,'OR length(body->>''token'')>256 OR (body ? ''language'' AND (jsonb_typeof(body->''language'')<>''string'' OR body->>''language'' NOT IN(''tr'',''en''))) THEN','OR length(body->>''token'')>256 THEN');
  definition := replace(definition,'(id,user_id,session_id,token,platform,language) VALUES(identifier,actor,sid,body->>''token'',body->>''platform'',coalesce(body->>''language'',''tr''))','(id,user_id,session_id,token,platform) VALUES(identifier,actor,sid,body->>''token'',body->>''platform'')');
  definition := replace(definition,'active=true,seen_at=now(),language=coalesce(body->>''language'',quiz_private.push_devices.language);','active=true,seen_at=now();');
  IF encode(extensions.digest(definition,'sha256'),'hex') <> '5ef9d0e9704a9ebeade7c9d554d61689902b812f28f659ea78685e1600c0097f' THEN RAISE EXCEPTION 'Unexpected push rollback replacement'; END IF;
  EXECUTE definition;
 END IF;
 SELECT pg_get_functiondef('public.push_worker(text,jsonb)'::regprocedure) INTO definition;
 IF encode(extensions.digest(definition,'sha256'),'hex') NOT IN ('605933045e1c2486fc68df85ce747735b44f372f5780f927b32920f996850e0c','29c37eaa89ea0e46b1be1844a13a5bf8b5c35a418df99115763ba097d1fcb309') THEN RAISE EXCEPTION 'Push rollback source drift'; END IF;
 IF encode(extensions.digest(definition,'sha256'),'hex')='29c37eaa89ea0e46b1be1844a13a5bf8b5c35a418df99115763ba097d1fcb309' THEN
  definition := replace(definition,'''recipientId'',q.user_id,''language'',d.language)','''recipientId'',q.user_id)');
  IF encode(extensions.digest(definition,'sha256'),'hex') <> '605933045e1c2486fc68df85ce747735b44f372f5780f927b32920f996850e0c' THEN RAISE EXCEPTION 'Unexpected push rollback replacement'; END IF;
  EXECUTE definition;
 END IF;
END $push_language_rollback$;
