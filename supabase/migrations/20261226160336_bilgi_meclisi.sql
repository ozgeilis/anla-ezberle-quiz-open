-- Bilgi Meclisi: one shared screen, up to 30 phones, optional guests.
-- Applied to the hosted database on 26 December 2026 with the owner's approval.
-- Additive: existing rooms, duels, ledgers and rankings are untouched, and
-- nothing here grants XP, so a hosted quiz can never move the ranking.
--
-- Trust model
--  * A host is a verified account (auth.uid()). A player is whoever holds the
--    random secret the phone made when joining; only its hash is stored.
--  * The server owns time, points and phases. Phones send a choice, not a score.
--  * The right answer leaves the server only after the question has closed.
--  * Realtime carries a revision or a count, never names, answers or codes.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

CREATE TABLE quiz_private.meclis_config(
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 enabled boolean NOT NULL DEFAULT false,
 max_players integer NOT NULL DEFAULT 30 CHECK(max_players BETWEEN 2 AND 100),
 -- Keeps the short-lived network fingerprints below meaningless elsewhere.
 salt text NOT NULL DEFAULT encode(extensions.gen_random_bytes(16),'hex')
);
INSERT INTO quiz_private.meclis_config DEFAULT VALUES;

/* Quizzes an account wrote itself. */
CREATE TABLE quiz_private.meclis_quizzes(
 id uuid PRIMARY KEY,
 owner_id uuid NOT NULL REFERENCES quiz_private.player_profiles(id) ON DELETE CASCADE,
 title text NOT NULL CHECK(char_length(title) BETWEEN 1 AND 60),
 questions jsonb NOT NULL CHECK(jsonb_typeof(questions)='array'),
 updated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX meclis_quizzes_owner_idx ON quiz_private.meclis_quizzes(owner_id,updated_at DESC);

CREATE TABLE quiz_private.meclis_rooms(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 code text NOT NULL CHECK(code ~ '^[0-9]{6}$'),
 host_id uuid NOT NULL REFERENCES quiz_private.player_profiles(id) ON DELETE CASCADE,
 request_id uuid NOT NULL,
 title text NOT NULL,theme text NOT NULL,custom boolean NOT NULL,
 manifest jsonb NOT NULL,question_count integer NOT NULL CHECK(question_count BETWEEN 1 AND 30),
 seconds integer NOT NULL CHECK(seconds IN(10,15,20,30)),
 shared_screen boolean NOT NULL,auto_next boolean NOT NULL,
 teams jsonb NOT NULL DEFAULT '[]' CHECK(jsonb_array_length(teams) IN(0,2,3,4)),
 phase text NOT NULL DEFAULT 'lobby' CHECK(phase IN('lobby','ready','answer','reveal','board','completed','closed')),
 position integer NOT NULL DEFAULT 0,
 phase_at timestamptz NOT NULL DEFAULT clock_timestamp(),phase_ends timestamptz,
 revision integer NOT NULL DEFAULT 1,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 expires_at timestamptz NOT NULL DEFAULT clock_timestamp()+interval '3 hours',
 UNIQUE(host_id,request_id)
);
CREATE UNIQUE INDEX meclis_open_code ON quiz_private.meclis_rooms(code) WHERE phase<>'closed';
CREATE INDEX meclis_rooms_expiry_idx ON quiz_private.meclis_rooms(expires_at);

CREATE TABLE quiz_private.meclis_players(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 room_id uuid NOT NULL REFERENCES quiz_private.meclis_rooms(id) ON DELETE CASCADE,
 token_hash bytea NOT NULL,
 name text NOT NULL,name_key text NOT NULL,avatar integer NOT NULL CHECK(avatar BETWEEN 0 AND 23),
 team integer CHECK(team BETWEEN 0 AND 3),
 joined_at timestamptz NOT NULL DEFAULT clock_timestamp(),seen_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 left_at timestamptz,removed boolean NOT NULL DEFAULT false,
 score integer NOT NULL DEFAULT 0,streak integer NOT NULL DEFAULT 0,correct integer NOT NULL DEFAULT 0,
 last_points integer NOT NULL DEFAULT 0,last_bonus integer NOT NULL DEFAULT 0,previous_rank integer,
 UNIQUE(room_id,token_hash)
);
CREATE UNIQUE INDEX meclis_player_name ON quiz_private.meclis_players(room_id,name_key) WHERE left_at IS NULL;

CREATE TABLE quiz_private.meclis_answers(
 room_id uuid NOT NULL REFERENCES quiz_private.meclis_rooms(id) ON DELETE CASCADE,
 player_id uuid NOT NULL REFERENCES quiz_private.meclis_players(id) ON DELETE CASCADE,
 position integer NOT NULL,choice integer NOT NULL CHECK(choice BETWEEN 0 AND 3),
 correct boolean NOT NULL,points integer NOT NULL CHECK(points BETWEEN 0 AND 1000),
 PRIMARY KEY(room_id,position,player_id)
);
CREATE INDEX meclis_answers_player_idx ON quiz_private.meclis_answers(player_id);

/* Guessing codes and flooding rooms, counted per hashed network address. */
CREATE TABLE quiz_private.meclis_throttle(
 key text PRIMARY KEY,window_at timestamptz NOT NULL DEFAULT clock_timestamp(),hits integer NOT NULL DEFAULT 1
);
CREATE TABLE quiz_private.meclis_reports(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 host_id uuid REFERENCES quiz_private.player_profiles(id) ON DELETE SET NULL,
 room_id uuid NOT NULL,title text NOT NULL,manifest jsonb NOT NULL,
 state text NOT NULL DEFAULT 'open' CHECK(state IN('open','closed')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),UNIQUE(room_id)
);
DO $$ DECLARE t text;BEGIN
 FOREACH t IN ARRAY ARRAY['meclis_config','meclis_quizzes','meclis_rooms','meclis_players','meclis_answers','meclis_throttle','meclis_reports'] LOOP
  EXECUTE format('ALTER TABLE quiz_private.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('ALTER TABLE quiz_private.%I FORCE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON quiz_private.%I FROM public,anon,authenticated',t);
 END LOOP;
END $$;

-- One hit on a named counter; false once the window is full.
CREATE FUNCTION quiz_private.meclis_allow(bucket text,most integer,span interval) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer;BEGIN
 INSERT INTO quiz_private.meclis_throttle AS x(key) VALUES(bucket) ON CONFLICT(key) DO UPDATE SET
  hits=CASE WHEN x.window_at<clock_timestamp()-span THEN 1 ELSE x.hits+1 END,
  window_at=CASE WHEN x.window_at<clock_timestamp()-span THEN clock_timestamp() ELSE x.window_at END
 RETURNING hits INTO n;
 RETURN n<=most;
END $$;
-- Cloudflare sets this header itself in front of the hosted API; a phone cannot.
CREATE FUNCTION quiz_private.meclis_network() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT encode(extensions.digest(c.salt||coalesce(h->>'cf-connecting-ip',split_part(h->>'x-forwarded-for',',',1),'unknown'),'sha256'),'hex')
 FROM quiz_private.meclis_config c CROSS JOIN LATERAL(SELECT nullif(current_setting('request.headers',true),'')::jsonb h) x WHERE c.singleton
$$;

-- Whole words only: a sentence may contain a listed term by accident of spelling.
CREATE FUNCTION quiz_private.meclis_clean_text(value text,most integer) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(char_length(btrim(value)) BETWEEN 1 AND most AND value!~'[[:cntrl:]<>]' AND value!~*'(https?:|www\.)'
 AND NOT EXISTS(SELECT 1 FROM regexp_split_to_table(translate(lower(normalize(value,NFKC)),'ıişğüöç0134','iisguocolea'),'[^a-z0-9]+') w JOIN quiz_private.profile_prohibited_terms t ON t.term=w),false)
$$;
/* [{t:{tr:{q,o[2..4],e?},en:…},c:0}] with the same options in every language. */
CREATE FUNCTION quiz_private.meclis_valid_questions(list jsonb) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE item jsonb;lang text;body jsonb;n integer;options integer;BEGIN
 IF jsonb_typeof(list) IS DISTINCT FROM 'array' OR jsonb_array_length(list) NOT BETWEEN 1 AND 30 THEN RETURN false;END IF;
 FOR item IN SELECT * FROM jsonb_array_elements(list) LOOP
  IF jsonb_typeof(item) IS DISTINCT FROM 'object' OR jsonb_typeof(item->'t') IS DISTINCT FROM 'object' OR coalesce(item->>'c','')!~'^[0-3]$' THEN RETURN false;END IF;
  IF EXISTS(SELECT 1 FROM jsonb_object_keys(item) k WHERE k NOT IN('t','c')) THEN RETURN false;END IF;
  options=null;
  FOR lang,body IN SELECT * FROM jsonb_each(item->'t') LOOP
   IF lang NOT IN('tr','en','az','ar') OR jsonb_typeof(body) IS DISTINCT FROM 'object' OR jsonb_typeof(body->'o') IS DISTINCT FROM 'array' THEN RETURN false;END IF;
   IF EXISTS(SELECT 1 FROM jsonb_object_keys(body) k WHERE k NOT IN('q','o','e')) THEN RETURN false;END IF;
   n=jsonb_array_length(body->'o');
   IF n NOT BETWEEN 2 AND 4 OR n<>coalesce(options,n) OR (item->>'c')::integer>=n THEN RETURN false;END IF;
   options=n;
   IF jsonb_typeof(body->'q') IS DISTINCT FROM 'string' OR NOT quiz_private.meclis_clean_text(body->>'q',300) THEN RETURN false;END IF;
   IF body?'e' AND (jsonb_typeof(body->'e') IS DISTINCT FROM 'string' OR NOT quiz_private.meclis_clean_text(body->>'e',800)) THEN RETURN false;END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(body->'o') o WHERE jsonb_typeof(o)<>'string' OR NOT quiz_private.meclis_clean_text(o#>>'{}',160)) THEN RETURN false;END IF;
   IF (SELECT count(DISTINCT lower(btrim(o))) FROM jsonb_array_elements_text(body->'o') o)<>n THEN RETURN false;END IF;
  END LOOP;
  IF options IS NULL THEN RETURN false;END IF;
 END LOOP;
 RETURN true;
END $$;

CREATE FUNCTION quiz_private.meclis_notify() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 -- Guests have no account, so the topic is public; its name is an unguessable id.
 PERFORM realtime.send(jsonb_build_object('revision',NEW.revision),'changed','meclis:'||NEW.id::text,false);
 RETURN NEW;
END $$;
CREATE TRIGGER meclis_notify AFTER UPDATE ON quiz_private.meclis_rooms FOR EACH ROW WHEN(NEW.revision<>OLD.revision) EXECUTE FUNCTION quiz_private.meclis_notify();

-- Points are added only here, when a question closes, so nobody can read the
-- outcome from a score that moves early.
CREATE FUNCTION quiz_private.meclis_close_question(r quiz_private.meclis_rooms) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 WITH standing AS(
  SELECT id,rank() OVER(ORDER BY score DESC)::integer place FROM quiz_private.meclis_players WHERE room_id=r.id AND left_at IS NULL
 ),outcome AS(
  SELECT p.id,coalesce(a.correct,false) good,coalesce(a.points,0) points,
   CASE WHEN a.correct THEN least(p.streak,5)*100 ELSE 0 END bonus,s.place
  FROM quiz_private.meclis_players p JOIN standing s ON s.id=p.id
  LEFT JOIN quiz_private.meclis_answers a ON a.room_id=r.id AND a.position=r.position AND a.player_id=p.id
 )
 UPDATE quiz_private.meclis_players p SET score=p.score+o.points+o.bonus,last_points=o.points+o.bonus,last_bonus=o.bonus,
  streak=CASE WHEN o.good THEN p.streak+1 ELSE 0 END,correct=p.correct+o.good::integer,
  previous_rank=CASE WHEN r.position>1 THEN o.place END
 FROM outcome o WHERE o.id=p.id
$$;

-- Moves a room to where the clock says it is. Whoever looks first does it, so
-- a game never depends on the host's phone staying awake. A host who steps the
-- game by hand gets five minutes a page before it moves on by itself.
CREATE FUNCTION quiz_private.meclis_advance(room uuid) RETURNS quiz_private.meclis_rooms
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r quiz_private.meclis_rooms;t timestamptz;at timestamptz;changed boolean=false;BEGIN
 SELECT * INTO r FROM quiz_private.meclis_rooms WHERE id=room FOR UPDATE;
 IF NOT FOUND OR r.phase='closed' THEN RETURN r;END IF;
 t=clock_timestamp();
 WHILE r.phase_ends IS NOT NULL AND r.phase_ends<=t AND r.phase IN('ready','answer','reveal','board') LOOP
  at=r.phase_ends;changed=true;
  IF r.phase='ready' THEN
   r.phase='answer';r.phase_ends=at+make_interval(secs=>r.seconds+0.6);
  ELSIF r.phase='answer' THEN
   PERFORM quiz_private.meclis_close_question(r);
   r.phase='reveal';r.phase_ends=at+CASE WHEN r.auto_next THEN interval '7 seconds' ELSE interval '5 minutes' END;
  ELSIF r.phase='reveal' AND r.position>=r.question_count THEN
   r.phase='completed';r.phase_ends=null;
  ELSIF r.phase='reveal' THEN
   r.phase='board';r.phase_ends=at+CASE WHEN r.auto_next THEN interval '6 seconds' ELSE interval '5 minutes' END;
  ELSE
   r.phase='ready';r.position=r.position+1;r.phase_ends=at+interval '4 seconds';
  END IF;
  r.phase_at=at;
 END LOOP;
 IF r.expires_at<=t THEN r.phase='closed';r.phase_ends=null;changed=true;END IF;
 IF changed THEN
  r.revision=r.revision+1;
  UPDATE quiz_private.meclis_rooms SET phase=r.phase,position=r.position,phase_at=r.phase_at,phase_ends=r.phase_ends,revision=r.revision WHERE id=r.id;
 END IF;
 RETURN r;
END $$;

-- What one phone or the shared screen may see right now.
CREATE FUNCTION quiz_private.meclis_view(r quiz_private.meclis_rooms,player uuid,host boolean) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE q jsonb;shown jsonb;closed_question boolean;lim integer;BEGIN
 closed_question=r.phase IN('reveal','board','completed');
 IF r.position>0 AND r.phase IN('ready','answer','reveal') THEN
  q=r.manifest->(r.position-1);
  SELECT jsonb_object_agg(key,CASE r.phase WHEN 'reveal' THEN value WHEN 'answer' THEN value-'e' ELSE value-'e'-'o' END) INTO shown FROM jsonb_each(q->'t');
  q=jsonb_build_object('t',shown)||CASE WHEN r.phase='reveal' THEN jsonb_build_object('c',q->'c') ELSE '{}'::jsonb END;
 END IF;
 lim=CASE r.phase WHEN 'board' THEN 5 ELSE 100 END;
 RETURN jsonb_build_object(
  'id',r.id,'code',r.code,'title',r.title,'theme',r.theme,'custom',r.custom,'phase',r.phase,'position',r.position,'count',r.question_count,
  'seconds',r.seconds,'sharedScreen',r.shared_screen,'autoNext',r.auto_next,'revision',r.revision,'host',host,
  'serverNow',clock_timestamp(),'phaseAt',r.phase_at,'phaseEnds',r.phase_ends,
  'deadline',CASE WHEN r.phase='answer' THEN r.phase_at+make_interval(secs=>r.seconds) END,
  'question',q,
  'teams',coalesce((SELECT jsonb_agg(jsonb_build_object('name',tm.name,'score',x.score,'players',x.n) ORDER BY tm.i) FROM jsonb_array_elements_text(r.teams) WITH ORDINALITY tm(name,i)
   CROSS JOIN LATERAL(SELECT CASE WHEN r.phase='answer' THEN 0 ELSE coalesce(round(avg(p.score)),0) END score,count(*) n FROM quiz_private.meclis_players p WHERE p.room_id=r.id AND p.left_at IS NULL AND p.team=tm.i-1) x),'[]'::jsonb),
  'playerCount',(SELECT count(*) FROM quiz_private.meclis_players WHERE room_id=r.id AND left_at IS NULL),
  'answered',(SELECT count(*) FROM quiz_private.meclis_answers WHERE room_id=r.id AND position=r.position),
  'choices',CASE WHEN r.phase='reveal' THEN(SELECT jsonb_agg((SELECT count(*) FROM quiz_private.meclis_answers a WHERE a.room_id=r.id AND a.position=r.position AND a.choice=i) ORDER BY i) FROM generate_series(0,3) i) END,
  'players',CASE WHEN r.phase IN('lobby','board','completed') THEN coalesce((SELECT jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'avatar',s.avatar,'team',s.team,'score',s.score,'correct',s.correct,'streak',s.streak,'rank',s.place,'previousRank',s.previous_rank) ORDER BY s.place,s.joined_at)
   FROM(SELECT p.*,rank() OVER(ORDER BY score DESC) place,row_number() OVER(ORDER BY score DESC,joined_at) line FROM quiz_private.meclis_players p WHERE room_id=r.id AND left_at IS NULL) s WHERE s.line<=lim),'[]'::jsonb) ELSE '[]'::jsonb END,
  'me',(SELECT jsonb_build_object('id',p.id,'name',p.name,'avatar',p.avatar,'team',p.team,'score',p.score,'correct',p.correct,'streak',p.streak,
    'rank',(SELECT count(*)+1 FROM quiz_private.meclis_players o WHERE o.room_id=r.id AND o.left_at IS NULL AND o.score>p.score),'previousRank',p.previous_rank,
    'lastPoints',CASE WHEN closed_question THEN p.last_points ELSE 0 END,'lastBonus',CASE WHEN closed_question THEN p.last_bonus ELSE 0 END,
    'choice',(SELECT choice FROM quiz_private.meclis_answers a WHERE a.room_id=r.id AND a.position=r.position AND a.player_id=p.id))
   FROM quiz_private.meclis_players p WHERE p.id=player));
END $$;

-- Names and answers of guests are not kept: a finished room disappears whole.
CREATE FUNCTION quiz_private.meclis_cleanup() RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 DELETE FROM quiz_private.meclis_rooms WHERE expires_at<clock_timestamp()-interval '1 hour';
 DELETE FROM quiz_private.meclis_throttle WHERE window_at<clock_timestamp()-interval '2 hours';
$$;

CREATE FUNCTION public.meclis_command(operation text,body jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid=auth.uid();cfg quiz_private.meclis_config;r quiz_private.meclis_rooms;p quiz_private.meclis_players;
 secret bytea;is_host boolean;bytes bytea;digits text;n integer;pos integer;pick integer;spent double precision;good boolean;names jsonb;nick text;list jsonb;t timestamptz;net text;BEGIN
 IF jsonb_typeof(body) IS DISTINCT FROM 'object' OR operation IS NULL OR length(body::text)>120000 THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
 SELECT * INTO cfg FROM quiz_private.meclis_config WHERE singleton;
 IF NOT cfg.enabled THEN RETURN quiz_private.failure('MECLIS_NOT_READY',503);END IF;

 -- Hosting and own quizzes need a verified account in good standing.
 IF operation IN('quiz_list','quiz_save','quiz_delete','create','restart','start','next','remove','close') THEN
  IF actor IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=actor AND email_confirmed_at IS NOT NULL AND NOT is_anonymous) THEN RETURN quiz_private.failure('SIGN_IN_REQUIRED',401);END IF;
  IF NOT EXISTS(SELECT 1 FROM quiz_private.player_profiles WHERE id=actor AND access_enabled) THEN RETURN quiz_private.failure('CLOSED_TEST_ONLY',403);END IF;
  IF quiz_private.social_restricted(actor) THEN RETURN quiz_private.failure('SOCIAL_RESTRICTED',403);END IF;
 END IF;

 IF operation='quiz_list' THEN
  RETURN jsonb_build_object('quizzes',coalesce((SELECT jsonb_agg(jsonb_build_object('id',id,'title',title,'questions',questions) ORDER BY updated_at DESC) FROM quiz_private.meclis_quizzes WHERE owner_id=actor),'[]'::jsonb));
 ELSIF operation='quiz_delete' THEN
  DELETE FROM quiz_private.meclis_quizzes WHERE id=(body->>'id')::uuid AND owner_id=actor;
  RETURN jsonb_build_object('deleted',FOUND);
 ELSIF operation='quiz_save' THEN
  IF body->>'id' IS NULL THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  IF NOT quiz_private.meclis_clean_text(body->>'title',60) OR NOT quiz_private.meclis_valid_questions(body->'questions') THEN RETURN quiz_private.failure('QUIZ_REJECTED');END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('meclis-quiz:'||actor::text,0));
  IF NOT EXISTS(SELECT 1 FROM quiz_private.meclis_quizzes WHERE id=(body->>'id')::uuid) AND(SELECT count(*) FROM quiz_private.meclis_quizzes WHERE owner_id=actor)>=20 THEN RETURN quiz_private.failure('QUIZ_LIMIT',409);END IF;
  INSERT INTO quiz_private.meclis_quizzes AS q(id,owner_id,title,questions) VALUES((body->>'id')::uuid,actor,btrim(body->>'title'),body->'questions')
  ON CONFLICT(id) DO UPDATE SET title=excluded.title,questions=excluded.questions,updated_at=clock_timestamp() WHERE q.owner_id=actor;
  IF NOT FOUND THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  RETURN jsonb_build_object('saved',true);
 END IF;

 -- Settings shared by a new room and by "play again" with the same players.
 IF operation IN('create','restart') THEN
  names=coalesce(body->'teams','[]'::jsonb);
  IF NOT quiz_private.meclis_clean_text(body->>'title',60) OR coalesce(body->>'theme','')!~'^[a-z_]{1,24}$' OR jsonb_typeof(body->'custom') IS DISTINCT FROM 'boolean'
   OR jsonb_typeof(body->'sharedScreen') IS DISTINCT FROM 'boolean' OR jsonb_typeof(body->'autoNext') IS DISTINCT FROM 'boolean' OR coalesce(body->>'seconds','') NOT IN('10','15','20','30')
   OR jsonb_typeof(names) IS DISTINCT FROM 'array' OR jsonb_array_length(names) NOT IN(0,2,3,4) THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(names) x WHERE jsonb_typeof(x)<>'string' OR NOT quiz_private.meclis_clean_text(x#>>'{}',20)) THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  IF NOT quiz_private.meclis_valid_questions(body->'questions') THEN RETURN quiz_private.failure('QUIZ_REJECTED');END IF;
 END IF;
 IF operation='create' THEN
  IF body->>'requestId' IS NULL THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('meclis-host:'||actor::text,0));
  -- A repeated request after a lost reply returns the same room.
  SELECT * INTO r FROM quiz_private.meclis_rooms WHERE host_id=actor AND request_id=(body->>'requestId')::uuid;
  IF FOUND THEN RETURN quiz_private.meclis_view(r,null,true);END IF;
  IF NOT quiz_private.meclis_allow('create:'||actor::text,20,interval '1 hour') THEN RETURN quiz_private.failure('RATE_LIMIT',429);END IF;
  PERFORM quiz_private.meclis_cleanup();
  -- One open room per host: the previous one ends when a new one opens.
  UPDATE quiz_private.meclis_rooms SET phase='closed',phase_ends=null,revision=revision+1 WHERE host_id=actor AND phase<>'closed';
  FOR n IN 1..20 LOOP
   bytes=extensions.gen_random_bytes(4);
   digits=lpad(((get_byte(bytes,0)::bigint*16777216+get_byte(bytes,1)*65536+get_byte(bytes,2)*256+get_byte(bytes,3))%1000000)::text,6,'0');
   BEGIN
    INSERT INTO quiz_private.meclis_rooms(code,host_id,request_id,title,theme,custom,manifest,question_count,seconds,shared_screen,auto_next,teams)
    VALUES(digits,actor,(body->>'requestId')::uuid,btrim(body->>'title'),body->>'theme',(body->>'custom')::boolean,body->'questions',jsonb_array_length(body->'questions'),(body->>'seconds')::integer,(body->>'sharedScreen')::boolean,(body->>'autoNext')::boolean,names) RETURNING * INTO r;
    RETURN quiz_private.meclis_view(r,null,true);
   EXCEPTION WHEN unique_violation THEN NULL;END;
  END LOOP;
  RETURN quiz_private.failure('SERVICE_UNAVAILABLE',503);
 END IF;

 IF body->>'token' IS NOT NULL THEN
  IF body->>'token'!~'^[0-9a-f]{64}$' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  secret=extensions.digest(body->>'token','sha256');
 END IF;

 -- Finding a room by its code: joining, looking before joining, or a TV.
 IF operation IN('peek','join') THEN
  net=quiz_private.meclis_network();
  IF coalesce(body->>'code','')!~'^[0-9]{6}$' THEN RETURN quiz_private.failure('INVALID_ROOM',404);END IF;
  SELECT * INTO r FROM quiz_private.meclis_rooms WHERE code=body->>'code' AND phase<>'closed' AND expires_at>clock_timestamp();
  IF NOT FOUND THEN
   IF NOT quiz_private.meclis_allow('miss:'||net,30,interval '1 minute') THEN RETURN quiz_private.failure('RATE_LIMIT',429);END IF;
   RETURN quiz_private.failure('INVALID_ROOM',404);
  END IF;
  -- An address that used up its guesses does not get to use a lucky one.
  IF EXISTS(SELECT 1 FROM quiz_private.meclis_throttle x WHERE x.key='miss:'||net AND x.hits>30 AND x.window_at>clock_timestamp()-interval '1 minute') THEN RETURN quiz_private.failure('RATE_LIMIT',429);END IF;
 ELSE
  IF coalesce(body->>'roomId','')!~'^[0-9a-f-]{36}$' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  SELECT * INTO r FROM quiz_private.meclis_rooms WHERE id=(body->>'roomId')::uuid;
  IF NOT FOUND THEN RETURN quiz_private.failure('ROOM_NOT_FOUND',404);END IF;
 END IF;
 is_host=actor IS NOT NULL AND r.host_id=actor;
 IF secret IS NOT NULL THEN SELECT * INTO p FROM quiz_private.meclis_players WHERE room_id=r.id AND token_hash=secret;END IF;

 -- Reading is the common call: it takes the room lock only when time has moved.
 IF operation IN('get','peek') THEN
  IF p.removed THEN RETURN quiz_private.failure('REMOVED',403);END IF;
  IF r.expires_at<=clock_timestamp() OR r.phase_ends<=clock_timestamp() THEN r=quiz_private.meclis_advance(r.id);END IF;
  IF p.id IS NOT NULL AND p.left_at IS NULL AND p.seen_at<clock_timestamp()-interval '4 seconds' THEN UPDATE quiz_private.meclis_players SET seen_at=clock_timestamp() WHERE id=p.id;END IF;
  RETURN quiz_private.meclis_view(r,CASE WHEN p.left_at IS NULL THEN p.id END,is_host);
 END IF;

 r=quiz_private.meclis_advance(r.id);t=clock_timestamp();
 IF r.id IS NULL THEN RETURN quiz_private.failure('ROOM_NOT_FOUND',404);END IF;

 IF operation='join' THEN
  IF secret IS NULL THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  SELECT * INTO p FROM quiz_private.meclis_players WHERE room_id=r.id AND token_hash=secret;
  IF p.removed THEN RETURN quiz_private.failure('REMOVED',403);END IF;
  IF r.phase='closed' THEN RETURN quiz_private.failure('ROOM_CLOSED',409);END IF;
  IF p.id IS NOT NULL AND p.left_at IS NULL THEN RETURN quiz_private.meclis_view(r,p.id,is_host);END IF;
  nick=regexp_replace(btrim(body->>'name'),'\s+',' ','g');
  IF coalesce(char_length(nick) NOT BETWEEN 2 AND 16,true) OR nick!~'[[:alnum:]]' OR nick~*'(https?:|www\.|\.com)' OR NOT quiz_private.valid_profile_content(nick) THEN RETURN quiz_private.failure('NAME_REJECTED');END IF;
  IF coalesce(body->>'avatar','')!~'^([0-9]|1[0-9]|2[0-3])$' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  -- A whole classroom may share one address, so this is generous.
  IF NOT quiz_private.meclis_allow('join:'||net,150,interval '1 minute') THEN RETURN quiz_private.failure('RATE_LIMIT',429);END IF;
  IF(SELECT count(*) FROM quiz_private.meclis_players WHERE room_id=r.id AND left_at IS NULL)>=cfg.max_players THEN RETURN quiz_private.failure('ROOM_FULL',409);END IF;
  IF(SELECT count(*) FROM quiz_private.meclis_players WHERE room_id=r.id)>=cfg.max_players*5 THEN RETURN quiz_private.failure('ROOM_FULL',409);END IF;
  digits=translate(lower(normalize(nick,NFKC)),'ıi̇','ii');
  IF EXISTS(SELECT 1 FROM quiz_private.meclis_players WHERE room_id=r.id AND left_at IS NULL AND name_key=digits) THEN RETURN quiz_private.failure('NAME_TAKEN',409);END IF;
  n=jsonb_array_length(r.teams);
  IF n>0 THEN
   -- Without a choice, the smallest team gets the new player.
   IF coalesce(body->>'team','')~'^[0-3]$' AND (body->>'team')::integer<n THEN pick=(body->>'team')::integer;
   ELSE SELECT i INTO pick FROM generate_series(0,n-1) i ORDER BY(SELECT count(*) FROM quiz_private.meclis_players WHERE room_id=r.id AND left_at IS NULL AND team=i),i LIMIT 1;END IF;
  END IF;
  INSERT INTO quiz_private.meclis_players AS x(room_id,token_hash,name,name_key,avatar,team) VALUES(r.id,secret,nick,digits,(body->>'avatar')::integer,pick)
  ON CONFLICT(room_id,token_hash) DO UPDATE SET left_at=null,seen_at=t,name=excluded.name,name_key=excluded.name_key,avatar=excluded.avatar,team=excluded.team RETURNING * INTO p;
  UPDATE quiz_private.meclis_rooms SET revision=revision+1 WHERE id=r.id RETURNING * INTO r;
  RETURN quiz_private.meclis_view(r,p.id,is_host);
 END IF;

 IF operation IN('start','next','remove','close','restart') THEN
  IF NOT is_host THEN RETURN quiz_private.failure('HOST_ONLY',403);END IF;
  IF r.phase='closed' THEN RETURN quiz_private.failure('ROOM_CLOSED',409);END IF;
  IF operation='close' THEN
   UPDATE quiz_private.meclis_rooms SET phase='closed',phase_ends=null,expires_at=t,revision=revision+1 WHERE id=r.id RETURNING * INTO r;
  ELSIF operation='remove' THEN
   UPDATE quiz_private.meclis_players SET left_at=t,removed=true WHERE id=(body->>'playerId')::uuid AND room_id=r.id AND left_at IS NULL;
   IF FOUND THEN UPDATE quiz_private.meclis_rooms SET revision=revision+1 WHERE id=r.id RETURNING * INTO r;END IF;
  ELSIF operation='start' THEN
   IF r.phase='lobby' THEN
    IF NOT EXISTS(SELECT 1 FROM quiz_private.meclis_players WHERE room_id=r.id AND left_at IS NULL) THEN RETURN quiz_private.failure('ROOM_NOT_READY',409);END IF;
    UPDATE quiz_private.meclis_rooms SET phase='ready',position=1,phase_at=t,phase_ends=t+interval '4 seconds',revision=revision+1 WHERE id=r.id RETURNING * INTO r;
   END IF;
  ELSIF operation='next' THEN
   -- The phase the host was looking at; a second tap must not skip a question.
   IF body->>'phase'=r.phase AND (body->>'position')::integer=r.position AND r.phase IN('ready','answer','reveal','board') THEN
    UPDATE quiz_private.meclis_rooms SET phase_ends=t WHERE id=r.id;
    r=quiz_private.meclis_advance(r.id);
   END IF;
  ELSE
   IF r.phase<>'completed' THEN RETURN quiz_private.failure('ROOM_CLOSED',409);END IF;
   DELETE FROM quiz_private.meclis_answers WHERE room_id=r.id;
   UPDATE quiz_private.meclis_players SET score=0,streak=0,correct=0,last_points=0,last_bonus=0,previous_rank=null,
    team=CASE WHEN jsonb_array_length(names)=0 THEN null ELSE x.line%jsonb_array_length(names) END
   FROM(SELECT id,row_number() OVER(ORDER BY score DESC,joined_at)-1 line FROM quiz_private.meclis_players WHERE room_id=r.id AND left_at IS NULL) x WHERE x.id=meclis_players.id;
   UPDATE quiz_private.meclis_rooms SET phase='lobby',position=0,phase_at=t,phase_ends=null,expires_at=t+interval '3 hours',title=btrim(body->>'title'),theme=body->>'theme',custom=(body->>'custom')::boolean,manifest=body->'questions',
    question_count=jsonb_array_length(body->'questions'),seconds=(body->>'seconds')::integer,shared_screen=(body->>'sharedScreen')::boolean,auto_next=(body->>'autoNext')::boolean,teams=names,revision=revision+1 WHERE id=r.id RETURNING * INTO r;
  END IF;
  RETURN quiz_private.meclis_view(r,CASE WHEN p.left_at IS NULL THEN p.id END,true);
 END IF;

 -- Everything below belongs to one player of this room.
 IF p.id IS NULL OR p.left_at IS NOT NULL THEN RETURN quiz_private.failure(CASE WHEN p.removed THEN 'REMOVED' ELSE 'ROOM_NOT_FOUND' END,403);END IF;
 IF operation='answer' THEN
  IF coalesce(body->>'position','')!~'^[0-9]{1,2}$' OR coalesce(body->>'choice','')!~'^[0-3]$' THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  pos=(body->>'position')::integer;pick=(body->>'choice')::integer;
  -- The first choice stands; asking again only repeats the current view.
  IF EXISTS(SELECT 1 FROM quiz_private.meclis_answers WHERE room_id=r.id AND position=pos AND player_id=p.id) THEN RETURN quiz_private.meclis_view(r,p.id,is_host);END IF;
  IF r.phase<>'answer' OR pos<>r.position THEN RETURN quiz_private.failure('ANSWER_LATE',409);END IF;
  list=r.manifest->(pos-1);
  IF pick>=(SELECT jsonb_array_length(value->'o') FROM jsonb_each(list->'t') LIMIT 1) THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  good=(list->>'c')::integer=pick;
  spent=least(1,greatest(0,extract(epoch FROM t-r.phase_at)/r.seconds));
  INSERT INTO quiz_private.meclis_answers VALUES(r.id,p.id,pos,pick,good,CASE WHEN good THEN round((1000-500*spent)::numeric)::integer ELSE 0 END);
  UPDATE quiz_private.meclis_players SET seen_at=t WHERE id=p.id;
  SELECT count(*) INTO n FROM quiz_private.meclis_answers WHERE room_id=r.id AND position=pos;
  PERFORM realtime.send(jsonb_build_object('position',pos,'answered',n),'answered','meclis:'||r.id::text,false);
  -- Nobody waits for a phone that has gone away.
  IF NOT EXISTS(SELECT 1 FROM quiz_private.meclis_players x WHERE x.room_id=r.id AND x.left_at IS NULL AND x.seen_at>t-interval '20 seconds' AND NOT EXISTS(SELECT 1 FROM quiz_private.meclis_answers a WHERE a.room_id=r.id AND a.position=pos AND a.player_id=x.id)) THEN
   UPDATE quiz_private.meclis_rooms SET phase_ends=t WHERE id=r.id;
   r=quiz_private.meclis_advance(r.id);
  END IF;
 ELSIF operation='team' THEN
  IF r.phase<>'lobby' OR coalesce(body->>'team','')!~'^[0-3]$' OR (body->>'team')::integer>=jsonb_array_length(r.teams) THEN RETURN quiz_private.failure('INVALID_REQUEST');END IF;
  UPDATE quiz_private.meclis_players SET team=(body->>'team')::integer WHERE id=p.id;
  UPDATE quiz_private.meclis_rooms SET revision=revision+1 WHERE id=r.id RETURNING * INTO r;
 ELSIF operation='leave' THEN
  UPDATE quiz_private.meclis_players SET left_at=t WHERE id=p.id;
  UPDATE quiz_private.meclis_rooms SET revision=revision+1 WHERE id=r.id RETURNING * INTO r;
  RETURN quiz_private.meclis_view(r,null,is_host);
 ELSIF operation='report' THEN
  -- The questions are kept with the report, since the room itself disappears.
  INSERT INTO quiz_private.meclis_reports(host_id,room_id,title,manifest) VALUES(r.host_id,r.id,r.title,r.manifest) ON CONFLICT DO NOTHING;
 ELSE
  RETURN quiz_private.failure('INVALID_REQUEST');
 END IF;
 RETURN quiz_private.meclis_view(r,p.id,is_host);
EXCEPTION WHEN invalid_text_representation OR numeric_value_out_of_range THEN RETURN quiz_private.failure('INVALID_REQUEST');
END $$;

DO $$ DECLARE f regprocedure;BEGIN
 FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='quiz_private' AND p.proname LIKE 'meclis\_%' LOOP
  EXECUTE format('REVOKE ALL ON FUNCTION %s FROM public,anon,authenticated',f);
 END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.meclis_command(text,jsonb) FROM public;
-- Guests call this too: the function itself checks the account or the secret.
GRANT EXECUTE ON FUNCTION public.meclis_command(text,jsonb) TO anon,authenticated;
SELECT cron.schedule('anla-meclis-cleanup','17 * * * *','SELECT quiz_private.meclis_cleanup()');
COMMIT;
