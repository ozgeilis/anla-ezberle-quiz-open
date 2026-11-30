-- Prepared locally only; hosted rollout requires separate approval.
-- Existing verified-actor/session guards, private RLS, rate budgets and event authorization are unchanged.
DO $push_language$
DECLARE settings text; worker text; next_definition text;
BEGIN
 SELECT pg_get_functiondef('public.push_settings(text,jsonb)'::regprocedure) INTO settings;
 IF encode(extensions.digest(settings,'sha256'),'hex') NOT IN ('5ef9d0e9704a9ebeade7c9d554d61689902b812f28f659ea78685e1600c0097f','677a03eed58508d0f08a90b70c026937d30f7ee8731d28ab53502e30155f0a67') THEN RAISE EXCEPTION 'push_settings source drift: nothing changed'; END IF;
 SELECT pg_get_functiondef('public.push_worker(text,jsonb)'::regprocedure) INTO worker;
 IF encode(extensions.digest(worker,'sha256'),'hex') NOT IN ('605933045e1c2486fc68df85ce747735b44f372f5780f927b32920f996850e0c','29c37eaa89ea0e46b1be1844a13a5bf8b5c35a418df99115763ba097d1fcb309') THEN RAISE EXCEPTION 'push_worker source drift: nothing changed'; END IF;
 ALTER TABLE quiz_private.push_devices ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'tr';
 IF NOT EXISTS(SELECT 1 FROM pg_attribute a JOIN pg_attrdef d ON d.adrelid=a.attrelid AND d.adnum=a.attnum WHERE a.attrelid='quiz_private.push_devices'::regclass AND a.attname='language' AND a.atttypid='text'::regtype AND a.attnotnull AND pg_get_expr(d.adbin,d.adrelid)='''tr''::text') THEN RAISE EXCEPTION 'Push language column drift'; END IF;
 IF EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='quiz_private.push_devices'::regclass AND conname='push_device_language_enum') THEN
  IF (SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid='quiz_private.push_devices'::regclass AND conname='push_device_language_enum') <> 'CHECK ((language = ANY (ARRAY[''tr''::text, ''en''::text])))' THEN RAISE EXCEPTION 'Push language constraint drift'; END IF;
 ELSE ALTER TABLE quiz_private.push_devices ADD CONSTRAINT push_device_language_enum CHECK(language IN('tr','en')); END IF;
 IF encode(extensions.digest(settings,'sha256'),'hex')='5ef9d0e9704a9ebeade7c9d554d61689902b812f28f659ea78685e1600c0097f' THEN
  next_definition := settings;
  next_definition := replace(next_definition,'k NOT IN(''deviceId'',''token'',''platform'')','k NOT IN(''deviceId'',''token'',''platform'',''language'')');
  next_definition := replace(next_definition,'OR length(body->>''token'')>256 THEN','OR length(body->>''token'')>256 OR (body ? ''language'' AND (jsonb_typeof(body->''language'')<>''string'' OR body->>''language'' NOT IN(''tr'',''en''))) THEN');
  next_definition := replace(next_definition,'(id,user_id,session_id,token,platform) VALUES(identifier,actor,sid,body->>''token'',body->>''platform'')','(id,user_id,session_id,token,platform,language) VALUES(identifier,actor,sid,body->>''token'',body->>''platform'',coalesce(body->>''language'',''tr''))');
  next_definition := replace(next_definition,'active=true,seen_at=now();','active=true,seen_at=now(),language=coalesce(body->>''language'',quiz_private.push_devices.language);');
  IF encode(extensions.digest(next_definition,'sha256'),'hex') <> '677a03eed58508d0f08a90b70c026937d30f7ee8731d28ab53502e30155f0a67' THEN RAISE EXCEPTION 'Unexpected push language replacement'; END IF;
  EXECUTE next_definition;
 END IF;
 IF encode(extensions.digest(worker,'sha256'),'hex')='605933045e1c2486fc68df85ce747735b44f372f5780f927b32920f996850e0c' THEN
  next_definition := worker;
  next_definition := replace(next_definition,'''recipientId'',q.user_id)','''recipientId'',q.user_id,''language'',d.language)');
  IF encode(extensions.digest(next_definition,'sha256'),'hex') <> '29c37eaa89ea0e46b1be1844a13a5bf8b5c35a418df99115763ba097d1fcb309' THEN RAISE EXCEPTION 'Unexpected push language replacement'; END IF;
  EXECUTE next_definition;
 END IF;
END $push_language$;
