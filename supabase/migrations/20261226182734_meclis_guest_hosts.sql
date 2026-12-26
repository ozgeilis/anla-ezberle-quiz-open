-- A Meclis can be opened without an account. The phone keeps a random key and
-- only its hash is stored, exactly like a guest player's secret.
-- Writing own questions still needs an account, so reported texts have an owner.
-- Applied to the hosted database on 26 December 2026 with the owner's approval.
DO $guest_hosts$
DECLARE f text;edit text[];
 edits text[][]:=ARRAY[
  ['secret bytea;is_host boolean;','secret bytea;host_secret bytea;owner text;is_host boolean;'],
  [' -- Hosting and own quizzes need a verified account in good standing.
 IF operation IN(''quiz_list'',''quiz_save'',''quiz_delete'',''create'',''restart'',''start'',''next'',''remove'',''close'') THEN',
   ' IF body->>''hostKey'' IS NOT NULL THEN
  IF body->>''hostKey''!~''^[0-9a-f]{64}$'' THEN RETURN quiz_private.failure(''INVALID_REQUEST'');END IF;
  host_secret=extensions.digest(body->>''hostKey'',''sha256'');
 END IF;
 -- Own questions need a verified account; so does hosting without a phone key.
 IF operation IN(''create'',''restart'') AND actor IS NULL AND body->''custom'' IS DISTINCT FROM ''false''::jsonb THEN RETURN quiz_private.failure(''SIGN_IN_REQUIRED'',401);END IF;
 IF operation IN(''quiz_list'',''quiz_save'',''quiz_delete'') OR(operation IN(''create'',''restart'',''start'',''next'',''remove'',''close'') AND(actor IS NOT NULL OR host_secret IS NULL)) THEN'],
  ['  PERFORM pg_advisory_xact_lock(hashtextextended(''meclis-host:''||actor::text,0));',
   '  IF actor IS NOT NULL THEN host_secret=null;END IF;
  owner=coalesce(actor::text,encode(host_secret,''hex''));
  PERFORM pg_advisory_xact_lock(hashtextextended(''meclis-host:''||owner,0));'],
  ['WHERE host_id=actor AND request_id=','WHERE(host_id=actor OR host_key_hash=host_secret) AND request_id='],
  ['  IF NOT quiz_private.meclis_allow(''create:''||actor::text,20,interval ''1 hour'') THEN',
   '  -- A new key costs nothing, so guests are also counted by network address.
  IF NOT quiz_private.meclis_allow(''create:''||owner,20,interval ''1 hour'') OR(actor IS NULL AND NOT quiz_private.meclis_allow(''host:''||quiz_private.meclis_network(),60,interval ''1 hour'')) THEN'],
  ['WHERE host_id=actor AND phase<>''closed'';','WHERE(host_id=actor OR host_key_hash=host_secret) AND phase<>''closed'';'],
  ['(code,host_id,request_id,','(code,host_id,host_key_hash,request_id,'],
  ['VALUES(digits,actor,','VALUES(digits,actor,host_secret,'],
  [' is_host=actor IS NOT NULL AND r.host_id=actor;',' is_host=coalesce(r.host_id=actor,false) OR coalesce(r.host_key_hash=host_secret,false);']];
BEGIN
 SELECT pg_get_functiondef('public.meclis_command(text,jsonb)'::regprocedure) INTO f;
 IF position('host_secret' IN f)>0 THEN RETURN;END IF;
 ALTER TABLE quiz_private.meclis_rooms ALTER COLUMN host_id DROP NOT NULL,ADD COLUMN host_key_hash bytea,ADD CONSTRAINT meclis_one_host CHECK(num_nonnulls(host_id,host_key_hash)=1);
 CREATE INDEX meclis_rooms_key_idx ON quiz_private.meclis_rooms(host_key_hash) WHERE host_key_hash IS NOT NULL;
 FOREACH edit SLICE 1 IN ARRAY edits LOOP
  IF length(f)-length(replace(f,edit[1],''))<>length(edit[1]) THEN RAISE EXCEPTION 'meclis_command source drift: nothing changed';END IF;
  f=replace(f,edit[1],edit[2]);
 END LOOP;
 EXECUTE f;
END $guest_hosts$;
