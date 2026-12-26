-- Bilgi Meclisi server rules with synthetic people. LOCAL ONLY, rolled back.
BEGIN;
SET LOCAL statement_timeout='60s';
UPDATE quiz_private.meclis_config SET enabled=true;
CREATE TEMP TABLE who(i integer PRIMARY KEY,id uuid DEFAULT gen_random_uuid());
INSERT INTO who(i) VALUES(1),(2);
INSERT INTO auth.users(id,email_confirmed_at,is_anonymous) SELECT id,now(),false FROM who;
INSERT INTO quiz_private.player_profiles(id,display_name,username,access_enabled) SELECT id,'Meclis Test '||i,'meclis_test_'||i,true FROM who;
CREATE FUNCTION pg_temp.as_user(n integer) RETURNS void LANGUAGE sql AS $$
 SELECT set_config('request.jwt.claims',CASE WHEN n=0 THEN '{"role":"anon"}' ELSE (SELECT json_build_object('sub',id,'role','authenticated')::text FROM who WHERE i=n) END,true),
  set_config('request.jwt.claim.sub',CASE WHEN n=0 THEN '' ELSE (SELECT id::text FROM who WHERE i=n) END,true),
  set_config('request.headers','{"cf-connecting-ip":"203.0.113.7"}',true)
$$;
CREATE FUNCTION pg_temp.tok(n integer) RETURNS text LANGUAGE sql AS $$ SELECT encode(extensions.digest('player'||n,'sha256'),'hex') $$;
CREATE FUNCTION pg_temp.call(op text,b jsonb) RETURNS jsonb LANGUAGE sql AS $$ SELECT public.meclis_command(op,b) $$;
CREATE FUNCTION pg_temp.must(ok boolean,label text) RETURNS void LANGUAGE plpgsql AS $$BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION 'FAILED: %',label;END IF;END$$;
CREATE FUNCTION pg_temp.err(r jsonb,code text,label text) RETURNS void LANGUAGE plpgsql AS $$BEGIN IF r->>'error' IS DISTINCT FROM code THEN RAISE EXCEPTION 'FAILED: % (expected %, got %)',label,code,left(r::text,200);END IF;END$$;
-- Moves the clock by pulling the room's times into the past.
CREATE FUNCTION pg_temp.wait(room uuid,s double precision) RETURNS void LANGUAGE sql AS $$
 UPDATE quiz_private.meclis_rooms SET phase_at=phase_at-make_interval(secs=>s),phase_ends=phase_ends-make_interval(secs=>s) WHERE id=room
$$;
CREATE TEMP TABLE quiz AS SELECT (SELECT jsonb_agg(jsonb_build_object('c',i%4,'t',jsonb_build_object('tr',jsonb_build_object('q','Soru '||i,'o',jsonb_build_array('A'||i,'B'||i,'C'||i,'D'||i),'e','Açıklama '||i),'en',jsonb_build_object('q','Question '||i,'o',jsonb_build_array('A'||i,'B'||i,'C'||i,'D'||i))))) FROM generate_series(1,3) i) q;
CREATE FUNCTION pg_temp.setup(extra jsonb) RETURNS jsonb LANGUAGE sql AS $$
 SELECT jsonb_build_object('requestId',gen_random_uuid(),'title','Aile Gecesi','theme','family','custom',false,'sharedScreen',true,'autoNext',true,'seconds',20,'questions',(SELECT q FROM quiz))||extra
$$;
DO $$DECLARE r jsonb;v jsonb;room uuid;code text;req jsonb;a text=pg_temp.tok(1);b text=pg_temp.tok(2);c text=pg_temp.tok(3);n integer;pid uuid;BEGIN
 -- Who may host.
 PERFORM pg_temp.as_user(0);
 PERFORM pg_temp.err(pg_temp.call('create',pg_temp.setup('{}')),'SIGN_IN_REQUIRED','a guest without a key cannot host');
 PERFORM pg_temp.err(pg_temp.call('quiz_list','{}'),'SIGN_IN_REQUIRED','guest has no quizzes');
 PERFORM pg_temp.as_user(1);
 -- Settings and content are checked.
 FOR v IN SELECT * FROM jsonb_array_elements('[{"seconds":5},{"seconds":"abc"},{"title":""},{"teams":["Tek"]},{"teams":["a","b","c","d","e"]},{"theme":"<x>"},{"autoNext":"yes"},{"teams":["<b>","x"]}]') LOOP
  PERFORM pg_temp.err(pg_temp.call('create',pg_temp.setup(v)),'INVALID_REQUEST','bad setting '||v::text);
 END LOOP;
 FOR v IN SELECT * FROM jsonb_array_elements('[[],[{"t":{"tr":{"q":"x","o":["a"]}},"c":0}],[{"t":{"tr":{"q":"x","o":["a","A "]}},"c":0}],[{"t":{"tr":{"q":"x","o":["a","b"]}},"c":2}],[{"t":{"tr":{"q":"siktir git","o":["a","b"]}},"c":1}],[{"t":{"tr":{"q":"bak https://x.y","o":["a","b"]}},"c":1}],[{"t":{"xx":{"q":"x","o":["a","b"]}},"c":1}],[{"t":{},"c":1}],[{"t":{"tr":{"q":"x","o":["a","b"]},"en":{"q":"x","o":["a","b","c"]}},"c":1}],[{"t":{"tr":{"q":"x","o":["a","b"]}},"c":1,"extra":1}]]') LOOP
  PERFORM pg_temp.err(pg_temp.call('create',pg_temp.setup(jsonb_build_object('questions',v))),'QUIZ_REJECTED','bad questions '||v::text);
 END LOOP;
 -- Creating twice with one request gives one room.
 req=pg_temp.setup('{"teams":["Kızlar","Erkekler"]}');
 r=pg_temp.call('create',req);room=(r->>'id')::uuid;code=r->>'code';
 PERFORM pg_temp.must(code~'^[0-9]{6}$' AND r->>'phase'='lobby' AND (r->>'host')::boolean,'room opens');
 PERFORM pg_temp.must(pg_temp.call('create',req)->>'id'=room::text,'create is idempotent');
 PERFORM pg_temp.err(pg_temp.call('start',jsonb_build_object('roomId',room)),'ROOM_NOT_READY','empty room cannot start');
 -- Guests join without an account.
 PERFORM pg_temp.as_user(0);
 PERFORM pg_temp.err(pg_temp.call('join',jsonb_build_object('code','000000','token',a,'name','Ali','avatar',1)),'INVALID_ROOM','unknown code');
 FOR v IN SELECT * FROM jsonb_array_elements('["A","","aaaaaaaaaaaaaaaaaaaa","<b>x","orospu cocu","...","x.com"]') LOOP
  PERFORM pg_temp.err(pg_temp.call('join',jsonb_build_object('code',code,'token',a,'name',v#>>'{}','avatar',1)),'NAME_REJECTED','bad name '||v::text);
 END LOOP;
 PERFORM pg_temp.err(pg_temp.call('join',jsonb_build_object('code',code,'token','short','name','Ali','avatar',1)),'INVALID_REQUEST','weak secret');
 r=pg_temp.call('join',jsonb_build_object('code',code,'token',a,'name','  Ali   Can ','avatar',1,'team',1));
 PERFORM pg_temp.must(r->'me'->>'name'='Ali Can' AND (r->'me'->>'team')::int=1 AND NOT(r->>'host')::boolean,'guest joins a chosen team');
 PERFORM pg_temp.must(pg_temp.call('join',jsonb_build_object('code',code,'token',a,'name','Başka','avatar',1))->'me'->>'name'='Ali Can','rejoining keeps the player');
 PERFORM pg_temp.err(pg_temp.call('join',jsonb_build_object('code',code,'token',b,'name','ALİ CAN','avatar',1)),'NAME_TAKEN','same name, other letters');
 r=pg_temp.call('join',jsonb_build_object('code',code,'token',b,'name','Zeynep','avatar',2));
 PERFORM pg_temp.must((r->'me'->>'team')::int=0,'smallest team is filled first');
 r=pg_temp.call('join',jsonb_build_object('code',code,'token',c,'name','Kötü','avatar',2));pid=(r->'me'->>'id')::uuid;
 PERFORM pg_temp.must(position('token' IN r::text)=0,'no secret in any view');
 -- Only the host runs the room.
 FOR v IN SELECT * FROM jsonb_array_elements('["start","next","remove","close","restart"]') LOOP
  PERFORM pg_temp.err(pg_temp.call(v#>>'{}',jsonb_build_object('roomId',room,'token',a)),'SIGN_IN_REQUIRED','guest '||v::text);
 END LOOP;
 PERFORM pg_temp.as_user(2);
 PERFORM pg_temp.err(pg_temp.call('start',jsonb_build_object('roomId',room)),'HOST_ONLY','other account cannot start');
 PERFORM pg_temp.as_user(1);
 PERFORM pg_temp.call('remove',jsonb_build_object('roomId',room,'playerId',pid));
 PERFORM pg_temp.as_user(0);
 PERFORM pg_temp.err(pg_temp.call('get',jsonb_build_object('roomId',room,'token',c)),'REMOVED','removed player is out');
 PERFORM pg_temp.err(pg_temp.call('join',jsonb_build_object('code',code,'token',c,'name','Yeni','avatar',2)),'REMOVED','removed player stays out');
 PERFORM pg_temp.err(pg_temp.call('answer',jsonb_build_object('roomId',room,'token',a,'position',1,'choice',1)),'ANSWER_LATE','no answers in the lobby');
 -- Question 1: the right choice is 1.
 PERFORM pg_temp.as_user(1);
 r=pg_temp.call('start',jsonb_build_object('roomId',room));
 PERFORM pg_temp.must(r->>'phase'='ready' AND r->'question'->'t'->'tr'->>'q'='Soru 1' AND r->'question'->'t'->'tr'->'o' IS NULL,'question first, choices later');
 PERFORM pg_temp.must(pg_temp.call('start',jsonb_build_object('roomId',room))->>'position'='1','starting twice is harmless');
 PERFORM pg_temp.wait(room,4);
 r=pg_temp.call('get',jsonb_build_object('roomId',room));
 PERFORM pg_temp.must(r->>'phase'='answer' AND jsonb_array_length(r->'question'->'t'->'en'->'o')=4,'choices open');
 PERFORM pg_temp.must(r->'question'->'c' IS NULL AND position('Açıklama' IN r::text)=0 AND r->'choices'='null'::jsonb,'even the host screen does not hold the answer early');
 PERFORM pg_temp.wait(room,10);
 PERFORM pg_temp.as_user(0);
 r=pg_temp.call('answer',jsonb_build_object('roomId',room,'token',a,'position',1,'choice',1));
 PERFORM pg_temp.must(r->>'phase'='answer' AND (r->'me'->>'choice')::int=1 AND (r->'me'->>'score')::int=0 AND (r->'me'->>'lastPoints')::int=0,'a taken answer reveals nothing');
 r=pg_temp.call('answer',jsonb_build_object('roomId',room,'token',a,'position',1,'choice',2));
 PERFORM pg_temp.must((r->'me'->>'choice')::int=1,'first choice stands');
 r=pg_temp.call('answer',jsonb_build_object('roomId',room,'token',b,'position',1,'choice',0));
 PERFORM pg_temp.must(r->>'phase'='reveal','everyone answered, question closes early');
 PERFORM pg_temp.must((r->'question'->>'c')::int=1 AND r->'choices'='[1,1,0,0]'::jsonb AND r->'question'->'t'->'tr'->>'e'='Açıklama 1','reveal shows answer, reason and spread');
 PERFORM pg_temp.must((r->'me'->>'lastPoints')::int=0,'wrong answer earns nothing');
 r=pg_temp.call('get',jsonb_build_object('roomId',room,'token',a));
 PERFORM pg_temp.must((r->'me'->>'score')::int BETWEEN 740 AND 750 AND (r->'me'->>'rank')::int=1,'half the time costs a quarter of the points');
 -- Board, then a stale "next" must not skip.
 PERFORM pg_temp.as_user(1);
 r=pg_temp.call('next',jsonb_build_object('roomId',room,'phase','reveal','position',1));
 PERFORM pg_temp.must(r->>'phase'='board' AND r->'players'->0->>'name'='Ali Can' AND r->'teams'->1->>'name'='Erkekler' AND (r->'teams'->1->>'score')::int>700,'board with teams');
 PERFORM pg_temp.must(pg_temp.call('next',jsonb_build_object('roomId',room,'phase','reveal','position',1))->>'phase'='board','double tap does not skip');
 PERFORM pg_temp.call('next',jsonb_build_object('roomId',room,'phase','board','position',1));
 PERFORM pg_temp.wait(room,4);
 -- Question 2 (right: 2): a streak bonus, and an answer that comes too late.
 PERFORM pg_temp.as_user(0);
 r=pg_temp.call('answer',jsonb_build_object('roomId',room,'token',a,'position',2,'choice',2));
 PERFORM pg_temp.must(r->>'phase'='answer','other player still thinking');
 PERFORM pg_temp.wait(room,21);
 PERFORM pg_temp.err(pg_temp.call('answer',jsonb_build_object('roomId',room,'token',b,'position',2,'choice',2)),'ANSWER_LATE','late answer');
 r=pg_temp.call('get',jsonb_build_object('roomId',room,'token',a));
 PERFORM pg_temp.must((r->'me'->>'lastBonus')::int=100 AND (r->'me'->>'streak')::int=2,'second right answer in a row');
 -- Nobody looks for a long time: the game still ends correctly.
 PERFORM pg_temp.wait(room,600);
 r=pg_temp.call('get',jsonb_build_object('roomId',room,'token',b));
 PERFORM pg_temp.must(r->>'phase'='completed' AND (r->'me'->>'rank')::int=2 AND jsonb_array_length(r->'players')=2,'unattended game completes');
 r=pg_temp.call('get',jsonb_build_object('roomId',room,'token',a));
 PERFORM pg_temp.must((r->'me'->>'streak')::int=0 AND (r->'me'->>'correct')::int=2,'missed question ends the streak');
 -- Play again with the same people.
 PERFORM pg_temp.as_user(1);
 r=pg_temp.call('restart',pg_temp.setup('{"seconds":10}')||jsonb_build_object('roomId',room));
 PERFORM pg_temp.must(r->>'phase'='lobby' AND r->>'code'=code AND jsonb_array_length(r->'players')=2 AND (r->'players'->0->>'score')::int=0 AND (r->>'seconds')::int=10,'same room, clean scores');
 -- A new room closes the old one.
 r=pg_temp.call('create',pg_temp.setup('{}'));
 PERFORM pg_temp.as_user(0);
 PERFORM pg_temp.must(pg_temp.call('get',jsonb_build_object('roomId',room,'token',a))->>'phase'='closed','old room closes');
 PERFORM pg_temp.err(pg_temp.call('join',jsonb_build_object('code',code,'token',a,'name','Ali','avatar',1)),'INVALID_ROOM','closed code is dead');
 -- Thirty players and no more.
 code=r->>'code';room=(r->>'id')::uuid;
 FOR n IN 1..30 LOOP PERFORM pg_temp.must(pg_temp.call('join',jsonb_build_object('code',code,'token',pg_temp.tok(100+n),'name','Oyuncu '||n,'avatar',n%24))->>'error' IS NULL,'player '||n);END LOOP;
 PERFORM pg_temp.err(pg_temp.call('join',jsonb_build_object('code',code,'token',pg_temp.tok(200),'name','Fazla','avatar',1)),'ROOM_FULL','31st player');
 PERFORM pg_temp.call('leave',jsonb_build_object('roomId',room,'token',pg_temp.tok(101)));
 PERFORM pg_temp.must(pg_temp.call('join',jsonb_build_object('code',code,'token',pg_temp.tok(200),'name','Fazla','avatar',1))->>'playerCount'='30','a free seat is used');
 PERFORM pg_temp.must(pg_temp.call('report',jsonb_build_object('roomId',room,'token',pg_temp.tok(200)))->>'error' IS NULL,'report');
 PERFORM pg_temp.must((SELECT count(*)=1 FROM quiz_private.meclis_reports),'report is stored');
 -- Guessing codes.
 FOR n IN 1..40 LOOP r=pg_temp.call('peek','{"code":"000000"}');END LOOP;
 PERFORM pg_temp.err(r,'RATE_LIMIT','guessing is stopped');
 PERFORM pg_temp.err(pg_temp.call('peek',jsonb_build_object('code',code)),'RATE_LIMIT','a lucky guess is not honoured');
 -- Broken input never raises.
 FOR v IN SELECT * FROM jsonb_array_elements('[{"roomId":"x"},{"roomId":null},{"roomId":"------------------------------------"},{"roomId":5},{}]') LOOP
  PERFORM pg_temp.must(pg_temp.call('get',v) ? 'error','bad id '||v::text);
 END LOOP;
 PERFORM pg_temp.err(pg_temp.call('nothing',jsonb_build_object('roomId',room,'token',pg_temp.tok(200))),'INVALID_REQUEST','unknown operation');
END$$;
-- A phone without an account hosts with its own key.
DO $$DECLARE r jsonb;room uuid;old uuid;code text;req jsonb;k text=pg_temp.tok(900);other text=pg_temp.tok(901);t text=pg_temp.tok(902);v jsonb;n integer;BEGIN
 PERFORM pg_temp.as_user(0);
 PERFORM set_config('request.headers','{"cf-connecting-ip":"203.0.113.90"}',true);
 PERFORM pg_temp.err(pg_temp.call('create',pg_temp.setup('{"hostKey":"short"}')),'INVALID_REQUEST','weak host key');
 PERFORM pg_temp.err(pg_temp.call('create',pg_temp.setup(jsonb_build_object('hostKey',k,'custom',true))),'SIGN_IN_REQUIRED','own questions need an account');
 PERFORM pg_temp.err(pg_temp.call('quiz_list',jsonb_build_object('hostKey',k)),'SIGN_IN_REQUIRED','a key opens no quiz list');
 PERFORM pg_temp.err(pg_temp.call('quiz_save',jsonb_build_object('hostKey',k,'id',gen_random_uuid(),'title','x','questions',(SELECT q FROM quiz))),'SIGN_IN_REQUIRED','a key saves no quiz');
 req=pg_temp.setup(jsonb_build_object('hostKey',k));
 r=pg_temp.call('create',req);room=(r->>'id')::uuid;code=r->>'code';
 PERFORM pg_temp.must((r->>'host')::boolean AND r->>'phase'='lobby','a guest opens a room');
 PERFORM pg_temp.must(position(k IN r::text)=0 AND NOT EXISTS(SELECT 1 FROM quiz_private.meclis_rooms WHERE id=room AND(host_id IS NOT NULL OR host_key_hash IS NULL)),'only the hash is kept');
 PERFORM pg_temp.must(pg_temp.call('create',req)->>'id'=room::text,'guest create is idempotent');
 PERFORM pg_temp.must(NOT(pg_temp.call('get',jsonb_build_object('roomId',room))->>'host')::boolean,'without the key there is no host');
 PERFORM pg_temp.must(NOT(pg_temp.call('join',jsonb_build_object('code',code,'token',t,'name','Elif','avatar',1))->>'host')::boolean,'a player is not the host');
 FOR v IN SELECT * FROM jsonb_array_elements('["start","next","remove","close"]') LOOP
  PERFORM pg_temp.err(pg_temp.call(v#>>'{}',jsonb_build_object('roomId',room,'token',t)),'SIGN_IN_REQUIRED','no key '||v::text);
  PERFORM pg_temp.err(pg_temp.call(v#>>'{}',jsonb_build_object('roomId',room,'hostKey',other)),'HOST_ONLY','other key '||v::text);
  PERFORM pg_temp.err(pg_temp.call(v#>>'{}',jsonb_build_object('roomId',room,'hostKey',t)),'HOST_ONLY','player secret '||v::text);
 END LOOP;
 PERFORM pg_temp.as_user(2);
 PERFORM pg_temp.err(pg_temp.call('start',jsonb_build_object('roomId',room)),'HOST_ONLY','an account cannot take a guest room');
 -- Signing in during the game does not lose the room.
 PERFORM pg_temp.must(pg_temp.call('start',jsonb_build_object('roomId',room,'hostKey',k))->>'phase'='ready','the key still works after signing in');
 PERFORM pg_temp.as_user(0);PERFORM set_config('request.headers','{"cf-connecting-ip":"203.0.113.90"}',true);
 PERFORM pg_temp.must(pg_temp.call('next',jsonb_build_object('roomId',room,'hostKey',k,'phase','ready','position',1))->>'phase'='answer','guest host steps on');
 old=room;r=pg_temp.call('create',pg_temp.setup(jsonb_build_object('hostKey',k)));room=(r->>'id')::uuid;
 PERFORM pg_temp.must((SELECT phase='closed' FROM quiz_private.meclis_rooms WHERE id=old),'one open room per phone');
 PERFORM pg_temp.must((SELECT count(*) FROM quiz_private.meclis_rooms WHERE phase<>'closed' AND host_key_hash IS NOT NULL)=1,'other hosts are untouched');
 PERFORM pg_temp.must(pg_temp.call('close',jsonb_build_object('roomId',room,'hostKey',k))->>'phase'='closed','guest host closes');
 FOR n IN 1..70 LOOP r=pg_temp.call('create',pg_temp.setup(jsonb_build_object('hostKey',pg_temp.tok(2000+n))));END LOOP;
 PERFORM pg_temp.err(r,'RATE_LIMIT','fresh keys do not avoid the limit');
 DELETE FROM quiz_private.meclis_rooms WHERE host_key_hash IS NOT NULL;
 PERFORM pg_temp.as_user(1);
END$$;
-- Own quizzes belong to their owner.
DO $$DECLARE r jsonb;q uuid=gen_random_uuid();n integer;BEGIN
 PERFORM pg_temp.as_user(1);
 PERFORM pg_temp.must((pg_temp.call('quiz_save',jsonb_build_object('id',q,'title','Sınıfım','questions',(SELECT quiz.q FROM quiz)))->>'saved')::boolean,'save');
 PERFORM pg_temp.as_user(2);
 PERFORM pg_temp.must(pg_temp.call('quiz_list','{}')->'quizzes'='[]'::jsonb,'other account sees nothing');
 PERFORM pg_temp.err(pg_temp.call('quiz_save',jsonb_build_object('id',q,'title','Çalıntı','questions',(SELECT quiz.q FROM quiz))),'INVALID_REQUEST','cannot overwrite');
 PERFORM pg_temp.must(NOT(pg_temp.call('quiz_delete',jsonb_build_object('id',q))->>'deleted')::boolean,'cannot delete');
 PERFORM pg_temp.as_user(1);
 PERFORM pg_temp.must(pg_temp.call('quiz_list','{}')->'quizzes'->0->>'title'='Sınıfım','still there');
 FOR n IN 1..19 LOOP PERFORM pg_temp.call('quiz_save',jsonb_build_object('id',gen_random_uuid(),'title','Q'||n,'questions',(SELECT quiz.q FROM quiz)));END LOOP;
 PERFORM pg_temp.err(pg_temp.call('quiz_save',jsonb_build_object('id',gen_random_uuid(),'title','21','questions',(SELECT quiz.q FROM quiz))),'QUIZ_LIMIT','twenty quizzes');
 -- Nothing remains of a deleted account or an old room.
 DELETE FROM quiz_private.player_profiles WHERE id=(SELECT id FROM who WHERE i=1);
 PERFORM pg_temp.must(NOT EXISTS(SELECT 1 FROM quiz_private.meclis_rooms) AND NOT EXISTS(SELECT 1 FROM quiz_private.meclis_players) AND NOT EXISTS(SELECT 1 FROM quiz_private.meclis_quizzes),'account deletion clears rooms, players and quizzes');
 PERFORM pg_temp.must((SELECT host_id IS NULL FROM quiz_private.meclis_reports),'report loses the account');
END$$;
-- Phones reach the tables only through the function.
SET LOCAL ROLE anon;
DO $$BEGIN
 BEGIN PERFORM 1 FROM quiz_private.meclis_players;RAISE EXCEPTION 'FAILED: open table';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN PERFORM quiz_private.meclis_cleanup();RAISE EXCEPTION 'FAILED: open helper';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 IF public.meclis_command('peek','{"code":"12"}')->>'error'<>'INVALID_ROOM' THEN RAISE EXCEPTION 'FAILED: guest entry';END IF;
END$$;
RESET ROLE;
SELECT 'meclis server rules: ok';
ROLLBACK;
