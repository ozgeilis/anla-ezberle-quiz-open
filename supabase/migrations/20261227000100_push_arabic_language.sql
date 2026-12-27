-- Adds Arabic ('ar') to the push languages a device may register.
-- Account/session guards, RLS, grants, budgets and push_worker are unchanged.
-- Deploy the push-dispatch function that knows 'ar' BEFORE applying this file.
-- Applied to the live project on 2026-12-27 with the owner's approval.
DO $push_arabic$
DECLARE settings text; before_azerbaijani text; next_definition text;
BEGIN
 SELECT pg_get_functiondef('public.push_settings(text,jsonb)'::regprocedure) INTO settings;
 IF position('NOT IN(''tr'',''en'',''az'',''ar'')' IN settings)=0 THEN
  before_azerbaijani := replace(settings,'NOT IN(''tr'',''en'',''az'')','NOT IN(''tr'',''en'')');
  IF before_azerbaijani=settings OR encode(extensions.digest(before_azerbaijani,'sha256'),'hex') <> '677a03eed58508d0f08a90b70c026937d30f7ee8731d28ab53502e30155f0a67' THEN RAISE EXCEPTION 'push_settings source drift: nothing changed'; END IF;
  next_definition := replace(settings,'body->>''language'' NOT IN(''tr'',''en'',''az'')','body->>''language'' NOT IN(''tr'',''en'',''az'',''ar'')');
  IF next_definition=settings THEN RAISE EXCEPTION 'Unexpected push language replacement'; END IF;
  EXECUTE next_definition;
 END IF;
 ALTER TABLE quiz_private.push_devices DROP CONSTRAINT IF EXISTS push_device_language_enum;
 ALTER TABLE quiz_private.push_devices ADD CONSTRAINT push_device_language_enum CHECK(language IN('tr','en','az','ar'));
END $push_arabic$;
