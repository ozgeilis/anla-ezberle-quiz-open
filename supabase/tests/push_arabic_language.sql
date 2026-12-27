-- Synthetic isolated fixture; everything rolls back.
BEGIN;
CREATE FUNCTION pg_temp.ok(ok boolean, label text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %',label; END IF; RAISE NOTICE 'ok: %',label; END $$;
CREATE TEMP TABLE before AS SELECT p.oid,p.proowner,p.proacl::text acl,p.prosecdef,p.proconfig,CASE WHEN p.proname='push_worker' THEN md5(p.prosrc) END body
 FROM pg_proc p WHERE p.oid IN('public.push_settings(text,jsonb)'::regprocedure,'public.push_worker(text,jsonb)'::regprocedure);

-- LOCAL_APPLY_FORWARD

SELECT pg_temp.ok((SELECT count(*)=2 FROM before b JOIN pg_proc p ON p.oid=b.oid WHERE p.proowner=b.proowner AND p.proacl::text IS NOT DISTINCT FROM b.acl AND p.prosecdef=b.prosecdef AND p.proconfig IS NOT DISTINCT FROM b.proconfig AND (b.body IS NULL OR b.body=md5(p.prosrc))),'grants, owner, search path and worker source unchanged');
DO $$
DECLARE a uuid:='a1000000-0000-4000-8000-0000000000a1'; b uuid:='a1000000-0000-4000-8000-0000000000a2';
 sa uuid:='a2000000-0000-4000-8000-0000000000a1'; da uuid:='a3000000-0000-4000-8000-0000000000a1'; rejected boolean; invalid jsonb; jobs jsonb;
 body jsonb:=jsonb_build_object('deviceId',da,'token','ExpoPushToken[ar_a]','platform','ios');
BEGIN
 INSERT INTO auth.users(id,email,email_confirmed_at,is_anonymous,is_sso_user) VALUES(a,'ar-a@example.invalid',now(),false,false),(b,'ar-b@example.invalid',now(),false,false);
 INSERT INTO auth.sessions(id,user_id) VALUES(sa,a);
 INSERT INTO quiz_private.player_profiles(id) VALUES(a),(b) ON CONFLICT DO NOTHING;
 UPDATE quiz_private.push_config SET test_actors=ARRAY[a,b] WHERE singleton;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','authenticated','sub',a,'session_id',sa)::text,true);
 PERFORM public.push_settings('enable',body||'{"language":"ar"}');
 PERFORM pg_temp.ok((SELECT language='ar' FROM quiz_private.push_devices WHERE id=da),'an Arabic phone is stored as Arabic');
 PERFORM public.push_settings('register',body);
 PERFORM pg_temp.ok((SELECT language='ar' FROM quiz_private.push_devices WHERE id=da),'an old client refresh keeps the language');
 FOR invalid IN SELECT value FROM jsonb_array_elements('["fr","AR","fa","",1,null,{}]') LOOP
  rejected:=false;
  BEGIN PERFORM public.push_settings('register',body||jsonb_build_object('language',invalid)); EXCEPTION WHEN OTHERS THEN rejected:=true; END;
  PERFORM pg_temp.ok(rejected AND (SELECT language='ar' FROM quiz_private.push_devices WHERE id=da),'refused language '||invalid::text);
 END LOOP;
 rejected:=false; BEGIN UPDATE quiz_private.push_devices SET language='fr' WHERE id=da; EXCEPTION WHEN check_violation THEN rejected:=true; END;
 PERFORM pg_temp.ok(rejected,'the table refuses unsupported languages too');
 INSERT INTO quiz_private.friendships(sender,recipient) VALUES(b,a);
 PERFORM set_config('request.jwt.claims','{"role":"service_role"}',true);
 jobs:=public.push_worker('claim','{}');
 PERFORM pg_temp.ok(jsonb_array_length(jobs)=1 AND jobs->0->>'language'='ar' AND jobs->0->>'kind'='friend_request','the sender receives the Arabic language with the event');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','authenticated','sub',a,'session_id',sa)::text,true);
 PERFORM public.push_settings('register',body||'{"language":"tr"}');
 PERFORM public.push_settings('register',body||'{"language":"az"}');
 PERFORM public.push_settings('register',body||'{"language":"en"}');
 PERFORM pg_temp.ok((SELECT language='en' FROM quiz_private.push_devices WHERE id=da),'Turkish, Azerbaijani and English still work');
END $$;
SELECT 'passed_push_arabic_checks';
ROLLBACK;
