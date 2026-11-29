-- Isolated synthetic fixture only. The runner inserts forward/rollback SQL below.
BEGIN;
CREATE TEMP TABLE localization_scope_rooms(id uuid PRIMARY KEY, dataset text, phase text, before_view jsonb);
CREATE TEMP TABLE localization_scope_snapshot(key text PRIMARY KEY, value jsonb);
DO $$
DECLARE a uuid; b uuid; ds text; ph text; rid uuid; m jsonb; opt text;
BEGIN
 SELECT (value->>0)::uuid,(value->>1)::uuid INTO a,b FROM quiz_private.v72_test_state WHERE key='actors';
 FOREACH ds IN ARRAY ARRAY['bank-v73','bank-v74'] LOOP
  m=quiz_private.live_manifest(ds,'mixed','easy',5);
  IF jsonb_array_length(m)<>5 THEN RAISE EXCEPTION 'Missing isolated live manifest'; END IF;
  FOREACH ph IN ARRAY ARRAY['answer','reveal','completed'] LOOP
   INSERT INTO quiz_private.live_rooms(code,host_id,request_id,dataset,question_count,state,phase,position,start_at,manifest,set_hash)
   VALUES(translate(substr(md5(gen_random_uuid()::text),1,6),'0123456789abcdef','ABCDEFGHJKLMNPQR'),a,gen_random_uuid(),ds,5,
     CASE WHEN ph='completed' THEN 'completed' ELSE 'playing' END,ph,1,clock_timestamp(),m,md5(m::text)) RETURNING id INTO rid;
   INSERT INTO quiz_private.live_members(room_id,player_id,in_round) VALUES(rid,a,true),(rid,b,true);
   SELECT correct_option INTO opt FROM quiz_private.live_keys WHERE dataset=ds AND id=m->0->>'id';
   INSERT INTO quiz_private.live_answers(room_id,player_id,position,option_id,request_id,is_correct)
     VALUES(rid,a,1,opt,gen_random_uuid(),true);
   INSERT INTO localization_scope_rooms VALUES(rid,ds,ph,quiz_private.live_view(a,rid)-'serverNow');
  END LOOP;
 END LOOP;
 INSERT INTO localization_scope_snapshot VALUES('functionPrivileges',
   (SELECT jsonb_build_object('owner',proowner,'acl',proacl,'definer',prosecdef,'config',proconfig)
    FROM pg_proc WHERE oid='quiz_private.live_view(uuid,uuid)'::regprocedure));
 INSERT INTO localization_scope_snapshot VALUES('tableSecurity',
   (SELECT jsonb_agg(jsonb_build_array(c.relname,c.relacl,c.relrowsecurity,c.relforcerowsecurity) ORDER BY c.relname)
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='quiz_private'));
 INSERT INTO localization_scope_snapshot VALUES('records',
   jsonb_build_object('rooms',(SELECT jsonb_agg(to_jsonb(r) ORDER BY r.id) FROM quiz_private.live_rooms r),
    'answers',(SELECT jsonb_agg(to_jsonb(x) ORDER BY x.room_id,x.player_id,x.position) FROM quiz_private.live_answers x),
    'rewards',(SELECT jsonb_agg(to_jsonb(x) ORDER BY x.room_id,x.player_id) FROM quiz_private.live_rewards x),
    'profiles',(SELECT jsonb_agg(to_jsonb(x) ORDER BY x.id) FROM quiz_private.player_profiles x)));
END $$;
-- LOCAL_APPLY_FORWARD
DO $$
DECLARE a uuid; item record; v jsonb; snapshot jsonb;
BEGIN
 SELECT (value->>0)::uuid INTO a FROM quiz_private.v72_test_state WHERE key='actors';
 -- Deliberately different from old v73 rooms: never infer scope from the global setting.
 -- Synthetic fixture approval only; this transaction is rolled back in the isolated DB.
 UPDATE quiz_private.bank_release_approval SET content_approved=true WHERE dataset='bank-v74';
 UPDATE quiz_private.live_config SET dataset='bank-v74';
 FOR item IN SELECT * FROM localization_scope_rooms LOOP
  v=quiz_private.live_view(a,item.id)-'serverNow';
  IF v->>'contentScope' IS DISTINCT FROM item.dataset OR (v-'contentScope') IS DISTINCT FROM item.before_view
  THEN RAISE EXCEPTION 'Stored scope or original response changed: % %',item.dataset,item.phase; END IF;
  IF item.phase='answer' AND (v->'review'<>'null'::jsonb OR v->'history'<>'[]'::jsonb)
  THEN RAISE EXCEPTION 'Pre-reveal answer data leaked'; END IF;
  IF item.phase='reveal' AND v->'review'->>'correctOptionId' IS NULL
  THEN RAISE EXCEPTION 'Revealed review missing'; END IF;
  IF item.phase='completed' AND jsonb_array_length(v->'history')<>5
  THEN RAISE EXCEPTION 'Completed historical question snapshots changed'; END IF;
 END LOOP;
 SELECT jsonb_build_object('owner',proowner,'acl',proacl,'definer',prosecdef,'config',proconfig) INTO snapshot
   FROM pg_proc WHERE oid='quiz_private.live_view(uuid,uuid)'::regprocedure;
 IF snapshot IS DISTINCT FROM (SELECT value FROM localization_scope_snapshot WHERE key='functionPrivileges')
 THEN RAISE EXCEPTION 'Function privilege or search_path changed'; END IF;
 SELECT jsonb_agg(jsonb_build_array(c.relname,c.relacl,c.relrowsecurity,c.relforcerowsecurity) ORDER BY c.relname) INTO snapshot
   FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='quiz_private';
 IF snapshot IS DISTINCT FROM (SELECT value FROM localization_scope_snapshot WHERE key='tableSecurity')
 THEN RAISE EXCEPTION 'Table ACL or RLS changed'; END IF;
 snapshot=jsonb_build_object('rooms',(SELECT jsonb_agg(to_jsonb(r) ORDER BY r.id) FROM quiz_private.live_rooms r),
   'answers',(SELECT jsonb_agg(to_jsonb(x) ORDER BY x.room_id,x.player_id,x.position) FROM quiz_private.live_answers x),
   'rewards',(SELECT jsonb_agg(to_jsonb(x) ORDER BY x.room_id,x.player_id) FROM quiz_private.live_rewards x),
   'profiles',(SELECT jsonb_agg(to_jsonb(x) ORDER BY x.id) FROM quiz_private.player_profiles x));
 IF snapshot IS DISTINCT FROM (SELECT value FROM localization_scope_snapshot WHERE key='records')
 THEN RAISE EXCEPTION 'Stored room, scoring, XP or profile changed'; END IF;
 RAISE NOTICE 'PASS live stored v73/v74 scope, original prompt/order/clock/review/history, pre-reveal secrecy, ACL/RLS and records preserved';
END $$;
-- LOCAL_APPLY_ROLLBACK
DO $$
DECLARE a uuid; item record;
BEGIN
 SELECT (value->>0)::uuid INTO a FROM quiz_private.v72_test_state WHERE key='actors';
 FOR item IN SELECT * FROM localization_scope_rooms LOOP
  IF (quiz_private.live_view(a,item.id)-'serverNow') IS DISTINCT FROM item.before_view
  THEN RAISE EXCEPTION 'Rollback failed to restore original response'; END IF;
 END LOOP;
 RAISE NOTICE 'PASS exact live response rollback without deleting rooms, answers, rewards or profiles';
END $$;
DO $$
DECLARE original text; changed text;
BEGIN
 original=pg_get_functiondef('quiz_private.live_view(uuid,uuid)'::regprocedure);
 changed=replace(original,'DECLARE r quiz_private.live_rooms;',E'DECLARE r quiz_private.live_rooms; -- isolated drift fixture\n');
 IF changed=original THEN RAISE EXCEPTION 'Drift fixture did not change the function'; END IF;
 EXECUTE changed;
 BEGIN
  EXECUTE $scope_drift_forward$
-- LOCAL_DRIFT_FORWARD
$scope_drift_forward$;
  RAISE EXCEPTION 'TEST drift was not rejected';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM<>'live_view source drift: stop and review; nothing was changed' THEN RAISE; END IF;
 END;
 IF pg_get_functiondef('quiz_private.live_view(uuid,uuid)'::regprocedure) IS DISTINCT FROM changed
 THEN RAISE EXCEPTION 'Rejected migration changed the drifted function'; END IF;
 EXECUTE original;
 RAISE NOTICE 'PASS unexpected function drift rejected without partial change';
END $$;
ROLLBACK;
