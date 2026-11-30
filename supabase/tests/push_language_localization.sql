-- Synthetic isolated fixture. All rows, function changes and the added column roll back.
BEGIN;
CREATE TEMP TABLE push_language_checks(name text);
CREATE FUNCTION pg_temp.check_push_language(ok boolean, label text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %',label; END IF; INSERT INTO push_language_checks VALUES(label); END $$;
CREATE TEMP TABLE push_language_snapshot(key text PRIMARY KEY, value jsonb);
DO $$
DECLARE a uuid:='91000000-0000-4000-8000-000000000001'; b uuid:='91000000-0000-4000-8000-000000000002';
 sa uuid:='92000000-0000-4000-8000-000000000001'; sb uuid:='92000000-0000-4000-8000-000000000002'; da uuid:='93000000-0000-4000-8000-000000000001';
BEGIN
 INSERT INTO auth.users(id,email,email_confirmed_at,is_anonymous,is_sso_user) VALUES(a,'language-a@example.invalid',now(),false,false),(b,'language-b@example.invalid',now(),false,false);
 INSERT INTO auth.sessions(id,user_id) VALUES(sa,a),(sb,b);
 INSERT INTO quiz_private.player_profiles(id) VALUES(a),(b);
 UPDATE quiz_private.push_config SET test_actors=ARRAY[a,b] WHERE singleton;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','authenticated','sub',a,'session_id',sa)::text,true);
 PERFORM public.push_settings('enable',jsonb_build_object('deviceId',da,'token','ExpoPushToken[language_a]','platform','ios'));
 INSERT INTO push_language_snapshot VALUES('legacy-device',(SELECT to_jsonb(d) FROM quiz_private.push_devices d WHERE id=da));
 INSERT INTO push_language_snapshot VALUES('security',(SELECT jsonb_build_object('rls',c.relrowsecurity,'force',c.relforcerowsecurity,'acl',c.relacl,'owner',c.relowner) FROM pg_class c WHERE c.oid='quiz_private.push_devices'::regclass));
 INSERT INTO push_language_snapshot VALUES('functions',(SELECT jsonb_agg(jsonb_build_object('oid',p.oid,'owner',p.proowner,'acl',p.proacl,'definer',p.prosecdef,'config',p.proconfig) ORDER BY p.oid) FROM pg_proc p WHERE p.oid IN('public.push_settings(text,jsonb)'::regprocedure,'public.push_worker(text,jsonb)'::regprocedure)));
 INSERT INTO push_language_snapshot VALUES('profiles',(SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM quiz_private.player_profiles p));
 INSERT INTO push_language_snapshot VALUES('config',(SELECT to_jsonb(p) FROM quiz_private.push_config p WHERE singleton));
END $$;

-- LOCAL_APPLY_FORWARD

DO $$
DECLARE a uuid:='91000000-0000-4000-8000-000000000001'; b uuid:='91000000-0000-4000-8000-000000000002';
 sa uuid:='92000000-0000-4000-8000-000000000001'; sb uuid:='92000000-0000-4000-8000-000000000002'; da uuid:='93000000-0000-4000-8000-000000000001'; da2 uuid:='93000000-0000-4000-8000-000000000002';
 rejected boolean; invalid jsonb; jobs jsonb; friendship uuid;
BEGIN
 PERFORM pg_temp.check_push_language((SELECT to_jsonb(d)-'language'=(SELECT value FROM push_language_snapshot WHERE key='legacy-device') AND language='tr' FROM quiz_private.push_devices d WHERE id=da),'old device gains only the explicit Turkish legacy default');
 PERFORM pg_temp.check_push_language((SELECT jsonb_build_object('rls',c.relrowsecurity,'force',c.relforcerowsecurity,'acl',c.relacl,'owner',c.relowner)=(SELECT value FROM push_language_snapshot WHERE key='security') FROM pg_class c WHERE c.oid='quiz_private.push_devices'::regclass),'private device RLS owner and grants unchanged');
 PERFORM pg_temp.check_push_language((SELECT jsonb_agg(jsonb_build_object('oid',p.oid,'owner',p.proowner,'acl',p.proacl,'definer',p.prosecdef,'config',p.proconfig) ORDER BY p.oid)=(SELECT value FROM push_language_snapshot WHERE key='functions') FROM pg_proc p WHERE p.oid IN('public.push_settings(text,jsonb)'::regprocedure,'public.push_worker(text,jsonb)'::regprocedure)),'RPC ACL definer owner and search path unchanged');
 PERFORM pg_temp.check_push_language((SELECT to_jsonb(p)=(SELECT value FROM push_language_snapshot WHERE key='config') FROM quiz_private.push_config p WHERE singleton),'migration does not enable push or change its rollout');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','authenticated','sub',a,'session_id',sa)::text,true);
 PERFORM public.push_settings('register',jsonb_build_object('deviceId',da,'token','ExpoPushToken[language_a]','platform','ios','language','en'));
 PERFORM public.push_settings('register',jsonb_build_object('deviceId',da2,'token','ExpoPushToken[language_a2]','platform','android','language','tr'));
 PERFORM public.push_settings('register',jsonb_build_object('deviceId',da,'token','ExpoPushToken[language_a]','platform','ios'));
 PERFORM pg_temp.check_push_language((SELECT language='en' FROM quiz_private.push_devices WHERE id=da) AND (SELECT language='tr' FROM quiz_private.push_devices WHERE id=da2),'language is per device and an old client refresh preserves the stored value');
 FOR invalid IN SELECT value FROM jsonb_array_elements('["fr","EN","",1,null,{},true]') LOOP
  rejected:=false;
  BEGIN PERFORM public.push_settings('register',jsonb_build_object('deviceId',da,'token','ExpoPushToken[language_a]','platform','ios','language',invalid)); EXCEPTION WHEN OTHERS THEN rejected:=true; END;
  PERFORM pg_temp.check_push_language(rejected AND (SELECT language='en' FROM quiz_private.push_devices WHERE id=da),'invalid or non-string locale rejected without changing preference');
 END LOOP;
 rejected:=false; BEGIN UPDATE quiz_private.push_devices SET language='fr' WHERE id=da; EXCEPTION WHEN check_violation THEN rejected:=true; END;
 PERFORM pg_temp.check_push_language(rejected,'database enum constraint rejects unsupported language too');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','authenticated','sub',b,'session_id',sb)::text,true);
 rejected:=false; BEGIN PERFORM public.push_settings('register',jsonb_build_object('deviceId',da,'token','ExpoPushToken[language_a]','platform','ios','language','tr')); EXCEPTION WHEN insufficient_privilege THEN rejected:=true; END;
 PERFORM pg_temp.check_push_language(rejected AND (SELECT language='en' FROM quiz_private.push_devices WHERE id=da),'another verified account cannot overwrite this device language');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','authenticated','sub',a,'session_id',sb)::text,true);
 rejected:=false; BEGIN PERFORM public.push_settings('register',jsonb_build_object('deviceId',da,'token','ExpoPushToken[language_a]','platform','ios','language','tr')); EXCEPTION WHEN insufficient_privilege THEN rejected:=true; END;
 PERFORM pg_temp.check_push_language(rejected,'foreign session cannot authorize a language registration');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','anon','sub',a,'session_id',sa)::text,true);
 rejected:=false; BEGIN PERFORM public.push_settings('register',jsonb_build_object('deviceId',da,'token','ExpoPushToken[language_a]','platform','ios','language','tr')); EXCEPTION WHEN insufficient_privilege THEN rejected:=true; END;
 PERFORM pg_temp.check_push_language(rejected,'anonymous claims cannot change device language');
 INSERT INTO quiz_private.friendships(sender,recipient) VALUES(b,a) RETURNING id INTO friendship;
 PERFORM set_config('request.jwt.claims','{"role":"service_role"}',true);
 jobs:=public.push_worker('claim','{}');
 PERFORM pg_temp.check_push_language(jsonb_array_length(jobs)=2 AND (SELECT count(DISTINCT value->>'language')=2 FROM jsonb_array_elements(jobs)),'same real event carries each recipient device language independently');
 PERFORM pg_temp.check_push_language((SELECT bool_and(value->>'kind'='friend_request' AND value->>'recipientId'=a::text AND value->>'source'='inbox' AND (SELECT count(*)=7 FROM jsonb_object_keys(value))) FROM jsonb_array_elements(jobs)),'claim retains original six fields and adds only language');
 PERFORM pg_temp.check_push_language((SELECT jsonb_agg(to_jsonb(p) ORDER BY id)=(SELECT value FROM push_language_snapshot WHERE key='profiles') FROM quiz_private.player_profiles p),'no profile score or XP changed');
 INSERT INTO push_language_snapshot VALUES('devices-after',(SELECT jsonb_agg(to_jsonb(d) ORDER BY id) FROM quiz_private.push_devices d));
END $$;

-- LOCAL_APPLY_ROLLBACK

SELECT pg_temp.check_push_language((SELECT jsonb_agg(to_jsonb(d) ORDER BY id)=(SELECT value FROM push_language_snapshot WHERE key='devices-after') FROM quiz_private.push_devices d),'rollback restores APIs without deleting stored languages or devices');
SELECT pg_temp.check_push_language(encode(extensions.digest(pg_get_functiondef('public.push_settings(text,jsonb)'::regprocedure),'sha256'),'hex')='5ef9d0e9704a9ebeade7c9d554d61689902b812f28f659ea78685e1600c0097f' AND encode(extensions.digest(pg_get_functiondef('public.push_worker(text,jsonb)'::regprocedure),'sha256'),'hex')='605933045e1c2486fc68df85ce747735b44f372f5780f927b32920f996850e0c','exact original API sources restored');
DO $$
DECLARE rejected boolean:=false;
BEGIN
 ALTER FUNCTION public.push_worker(text,jsonb) SET extra_float_digits TO 2;
 BEGIN
  EXECUTE $synthetic_drift$
  -- LOCAL_DRIFT_FORWARD
  $synthetic_drift$;
 EXCEPTION WHEN OTHERS THEN
  IF SQLERRM NOT LIKE '%source drift%' THEN RAISE; END IF;
  rejected:=true;
 END;
 PERFORM pg_temp.check_push_language(rejected AND encode(extensions.digest(pg_get_functiondef('public.push_settings(text,jsonb)'::regprocedure),'sha256'),'hex')='5ef9d0e9704a9ebeade7c9d554d61689902b812f28f659ea78685e1600c0097f','unexpected worker source fails before either API can change');
END $$;
SELECT count(*) AS passed_push_language_checks FROM push_language_checks;
ROLLBACK;
