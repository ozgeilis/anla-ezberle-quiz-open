-- Adds Azerbaijani ('az') to the push languages a device may register.
-- Account/session guards, RLS, grants, budgets and push_worker are unchanged.
-- Deploy the push-dispatch function that knows 'az' BEFORE applying this file.
-- Applied to the live project on 2026-12-26 after the owner approved it.
DO $push_azerbaijani$
DECLARE settings text; next_definition text;
BEGIN
 SELECT pg_get_functiondef('public.push_settings(text,jsonb)'::regprocedure) INTO settings;
 next_definition := replace(settings,'body->>''language'' NOT IN(''tr'',''en'')','body->>''language'' NOT IN(''tr'',''en'',''az'')');
 IF position('NOT IN(''tr'',''en'',''az'')' IN settings)=0 THEN
  IF encode(extensions.digest(settings,'sha256'),'hex') <> '677a03eed58508d0f08a90b70c026937d30f7ee8731d28ab53502e30155f0a67' THEN RAISE EXCEPTION 'push_settings source drift: nothing changed'; END IF;
  IF next_definition=settings THEN RAISE EXCEPTION 'Unexpected push language replacement'; END IF;
  EXECUTE next_definition;
 END IF;
 ALTER TABLE quiz_private.push_devices DROP CONSTRAINT IF EXISTS push_device_language_enum;
 ALTER TABLE quiz_private.push_devices ADD CONSTRAINT push_device_language_enum CHECK(language IN('tr','en','az'));
END $push_azerbaijani$;
