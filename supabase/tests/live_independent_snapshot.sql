-- Aggregate only, isolated synthetic fixtures. No row data leaves the test DB.
SELECT jsonb_build_object(
 'rooms',(SELECT md5(string_agg((to_jsonb(r)-'pacing_version')::text,',' ORDER BY id)) FROM quiz_private.live_rooms r),
 'members',(SELECT md5(string_agg((to_jsonb(m)-ARRAY['next_position','question_opened_at','finished_at'])::text,',' ORDER BY room_id,player_id)) FROM quiz_private.live_members m),
 'answers',(SELECT md5(string_agg(to_jsonb(a)::text,',' ORDER BY room_id,player_id,position)) FROM quiz_private.live_answers a),
 'rewards',(SELECT md5(string_agg(to_jsonb(w)::text,',' ORDER BY room_id,player_id)) FROM quiz_private.live_rewards w),
 'profiles',(SELECT md5(string_agg(to_jsonb(p)::text,',' ORDER BY id)) FROM quiz_private.player_profiles p),
 'config',(SELECT to_jsonb(c)-'independent_enabled' FROM quiz_private.live_config c WHERE singleton),
 'views',(SELECT md5(string_agg((quiz_private.live_view(m.player_id,m.room_id)-ARRAY['serverNow','pacingVersion'])::text,',' ORDER BY room_id,player_id)) FROM quiz_private.live_members m),
 'privileges',(SELECT jsonb_agg(jsonb_build_array(proowner,proacl,prosecdef,proconfig) ORDER BY oid) FROM pg_proc WHERE oid IN ('quiz_private.live_advance(uuid)'::regprocedure,'quiz_private.live_view(uuid,uuid)'::regprocedure,'public.live_room_command(uuid,text,jsonb)'::regprocedure)),
 'rls',(SELECT jsonb_agg(jsonb_build_array(c.relname,c.relacl,c.relrowsecurity,c.relforcerowsecurity) ORDER BY c.relname) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='quiz_private' AND c.relkind='r')
)::text;
