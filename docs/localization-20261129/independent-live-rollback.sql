-- After explicit approval only. First switch independent_enabled off; keep the
-- compatible handler until every independent room is terminal. No rows/columns
-- are deleted, no existing room is converted to another timing rule.
BEGIN;
SET LOCAL lock_timeout='5s';
DO $$ BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='quiz_private.live_advance(uuid)'::regprocedure)<>'76f5c8a156d0fa82ae3ad9d80f1a2c1e'
 OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='quiz_private.live_view(uuid,uuid)'::regprocedure)<>'2750d3bc99ed3b538cd3baa1851ed79e'
 OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='public.live_room_command(uuid,text,jsonb)'::regprocedure)<>'d65c685759c9d4cd3107ca7ef838c85c'
 THEN RAISE EXCEPTION 'Independent live rollback source drift'; END IF;
 IF EXISTS(SELECT 1 FROM quiz_private.live_rooms WHERE pacing_version=1 AND state NOT IN('completed','cancelled','expired'))
 THEN RAISE EXCEPTION 'Independent rooms must drain before source rollback'; END IF;
END $$;
UPDATE quiz_private.live_config SET independent_enabled=false WHERE singleton;
DO $patch$
DECLARE original text;updated text;needle text;replacement text;signature text;item jsonb;
BEGIN
 FOR item IN SELECT value FROM jsonb_array_elements($patches$[
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": " IF operation='room_answer' THEN\n  IF r.pacing_version=1 THEN RETURN quiz_private.live_independent_answer(actor,rid,body); END IF;",
    "replacement": " IF operation='room_answer' THEN"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": " IF r.pacing_version=1 AND body->>'timingVersion' IS DISTINCT FROM '3' THEN RETURN quiz_private.failure('UPDATE_REQUIRED',409); END IF;\n PERFORM quiz_private.live_advance(r.id);SELECT * INTO r FROM quiz_private.live_rooms WHERE id=rid;",
    "replacement": " PERFORM quiz_private.live_advance(r.id);SELECT * INTO r FROM quiz_private.live_rooms WHERE id=rid;"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": "  IF NOT FOUND THEN RETURN quiz_private.failure('INVALID_ROOM',404);END IF;\n  IF r.pacing_version=1 AND body->>'timingVersion' IS DISTINCT FROM '3' THEN RETURN quiz_private.failure('UPDATE_REQUIRED',409); END IF;",
    "replacement": "  IF NOT FOUND THEN RETURN quiz_private.failure('INVALID_ROOM',404);END IF;"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": "INSERT INTO quiz_private.live_rooms(code,host_id,request_id,dataset,pacing_version) VALUES(code_text,actor,req,cfg.dataset,CASE WHEN body->>'timingVersion'='3' THEN 1 ELSE 0 END)",
    "replacement": "INSERT INTO quiz_private.live_rooms(code,host_id,request_id,dataset) VALUES(code_text,actor,req,cfg.dataset)"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": " ELSIF operation='room_create' THEN\n  IF body->>'timingVersion'='3' AND NOT cfg.independent_enabled THEN RETURN quiz_private.failure('UPDATE_REQUIRED',409); END IF;",
    "replacement": " ELSIF operation='room_create' THEN"
  },
  {
    "signature": "public.live_room_command(uuid,text,jsonb)",
    "needle": "RETURN jsonb_build_object('pacingVersion',CASE WHEN cfg.independent_enabled THEN 1 ELSE 0 END,'combinations',",
    "replacement": "RETURN jsonb_build_object('combinations',"
  },
  {
    "signature": "quiz_private.live_view(uuid,uuid)",
    "needle": "RETURN jsonb_build_object('id',r.id,'pacingVersion',r.pacing_version,",
    "replacement": "RETURN jsonb_build_object('id',r.id,"
  },
  {
    "signature": "quiz_private.live_view(uuid,uuid)",
    "needle": " IF r.pacing_version=1 AND r.state='playing' THEN RETURN quiz_private.live_independent_view(actor,r.id); END IF;\n q=CASE WHEN r.position>0 THEN r.manifest->(r.position-1) END;",
    "replacement": " q=CASE WHEN r.position>0 THEN r.manifest->(r.position-1) END;"
  },
  {
    "signature": "quiz_private.live_advance(uuid)",
    "needle": " IF NOT FOUND OR r.state IN('completed','expired','cancelled') THEN RETURN; END IF;\n IF r.pacing_version=1 AND r.start_at IS NOT NULL THEN PERFORM quiz_private.live_independent_advance(r.id);RETURN; END IF;",
    "replacement": " IF NOT FOUND OR r.state IN('completed','expired','cancelled') THEN RETURN; END IF;"
  }
]$patches$::jsonb) LOOP
  signature=item->>'signature';needle=item->>'needle';replacement=item->>'replacement';
  SELECT pg_get_functiondef(signature::regprocedure) INTO original;
  IF (length(original)-length(replace(original,needle,'')))/length(needle)<>1 THEN RAISE EXCEPTION 'Independent rollback anchor drift: %',signature; END IF;
  updated=replace(original,needle,replacement);EXECUTE updated;
 END LOOP;
END $patch$;
DO $$ BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='quiz_private.live_advance(uuid)'::regprocedure)<>'60abe935ee2bfd517f14b3745d5e7420'
 OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='quiz_private.live_view(uuid,uuid)'::regprocedure)<>'6e400df03cc1ad931968cd6912f97061'
 OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='public.live_room_command(uuid,text,jsonb)'::regprocedure)<>'a130dbe4f25bbac8c2086bd49d04630e'
 THEN RAISE EXCEPTION 'Original live source restoration failed'; END IF;
END $$;
COMMIT;
