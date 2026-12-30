BEGIN;
-- Filter new draws only. Preserve immutable banks, prior matches and references.
-- new74-history-015 names TDV only in translations.
CREATE FUNCTION quiz_private.international_prompt(id text, prompt text)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT SET search_path='' AS $$
 SELECT id <> 'new74-history-015' AND prompt !~* 'TDV|Türkiye Diyanet Vakfı'
$$;
REVOKE ALL ON FUNCTION quiz_private.international_prompt(text,text) FROM PUBLIC;

CREATE OR REPLACE FUNCTION quiz_private.live_manifest(ds text,tp text,lv text,n integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p quiz_private.live_pools;q quiz_private.live_questions;used text[]='{}';ids text[]='{}';counts jsonb='{"easy":0,"medium":0,"hard":0}';result jsonb;
BEGIN
 SELECT * INTO p FROM quiz_private.live_pools WHERE dataset=ds AND topic=tp AND level=lv AND question_count=n;
 IF NOT FOUND OR jsonb_array_length(p.sample)<>n THEN RETURN NULL; END IF;
 FOR q IN SELECT * FROM quiz_private.live_questions WHERE dataset=ds AND (tp='mixed' OR topic=tp) AND p.candidates ? id AND quiz_private.international_prompt(id,question->>'prompt') ORDER BY random() LOOP
  IF NOT(q.concept_keys && used) AND (counts->>q.difficulty)::integer<(p.quotas->>q.difficulty)::integer THEN
   ids=array_append(ids,q.id);used=used||q.concept_keys;counts=jsonb_set(counts,ARRAY[q.difficulty],to_jsonb((counts->>q.difficulty)::integer+1));
   EXIT WHEN cardinality(ids)=n;
  END IF;
 END LOOP;
 -- The exact shared selector produced this witness; greedy failure cannot widen the pool.
 IF cardinality(ids)<>n THEN
   SELECT array_agg(s.id) INTO ids FROM jsonb_array_elements_text(p.sample) AS s(id)
   JOIN quiz_private.live_questions l ON l.dataset=ds AND l.id=s.id
   WHERE quiz_private.international_prompt(l.id,l.question->>'prompt');
   IF cardinality(ids) IS DISTINCT FROM n THEN RETURN NULL; END IF;
 END IF;
 SELECT jsonb_agg(question ORDER BY random()) INTO result FROM quiz_private.live_questions WHERE dataset=ds AND id=ANY(ids);
 RETURN result;
END $$;

CREATE OR REPLACE FUNCTION quiz_private.live_manifest_recent(
 ds text,tp text,lv text,n integer,players uuid[]
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
 pool quiz_private.live_pools;
 candidate quiz_private.live_questions;
 used_keys text[];
 picked text[];
 difficulties jsonb;
 blocked text[];
 round_limit integer;
 try_number integer;
 player_uuid uuid;
 result jsonb;
BEGIN
 SELECT * INTO pool FROM quiz_private.live_pools
 WHERE dataset=ds AND topic=tp AND level=lv AND question_count=n;
 IF NOT FOUND OR jsonb_array_length(pool.sample)<>n THEN RETURN NULL; END IF;
 -- Lock players in stable order to prevent simultaneously started rooms from
 -- both selecting unseen questions on the basis of the same stale history.
 FOR player_uuid IN SELECT DISTINCT p FROM unnest(players) AS t(p) ORDER BY p LOOP
   PERFORM pg_advisory_xact_lock(hashtextextended('live-history:'||player_uuid::text,0));
 END LOOP;

 -- Strictly exclude five latest rounds; if the constrained pool becomes too
 -- small, progressively release the oldest rounds instead of using a fixed set.
 FOR round_limit IN REVERSE 5..0 LOOP
   SELECT coalesce(array_agg(DISTINCT item.value->>'id'),'{}'::text[]) INTO blocked
   FROM (
     SELECT previous.manifest
     FROM (
       SELECT r.manifest,
              row_number() OVER (PARTITION BY m.player_id ORDER BY r.start_at DESC,r.id DESC) AS ordinal
       FROM quiz_private.live_members m
       JOIN quiz_private.live_rooms r ON r.id=m.room_id
       WHERE m.player_id=ANY(players) AND m.in_round AND r.start_at IS NOT NULL AND r.manifest IS NOT NULL
     ) previous
     WHERE previous.ordinal<=round_limit
   ) recent
   CROSS JOIN LATERAL jsonb_array_elements(recent.manifest) AS item(value);

   FOR try_number IN 1..24 LOOP
     used_keys='{}'::text[];
     picked='{}'::text[];
     difficulties='{"easy":0,"medium":0,"hard":0}'::jsonb;
     FOR candidate IN
       SELECT * FROM quiz_private.live_questions q
       WHERE q.dataset=ds AND (tp='mixed' OR q.topic=tp)
         AND quiz_private.international_prompt(q.id,q.question->>'prompt')
         AND pool.candidates ? q.id AND NOT(q.id=ANY(blocked))
       ORDER BY random()
     LOOP
       IF NOT(candidate.concept_keys && used_keys)
          AND (difficulties->>candidate.difficulty)::integer < (pool.quotas->>candidate.difficulty)::integer THEN
         picked=array_append(picked,candidate.id);
         used_keys=used_keys||candidate.concept_keys;
         difficulties=jsonb_set(difficulties,ARRAY[candidate.difficulty],
           to_jsonb((difficulties->>candidate.difficulty)::integer+1));
         EXIT WHEN cardinality(picked)=n;
       END IF;
     END LOOP;
     IF cardinality(picked)=n THEN
       SELECT jsonb_agg(q.question ORDER BY random()) INTO result
       FROM quiz_private.live_questions q
       WHERE q.dataset=ds AND q.id=ANY(picked);
       RETURN result;
     END IF;
   END LOOP;
 END LOOP;
 -- The fallback must apply the same restrictions, including to saved samples.
 RETURN quiz_private.live_manifest(ds,tp,lv,n);
END $$;

create or replace function quiz_private.async_manifest_recent_legacy(scope text, player uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended('async-history:'||player::text,0));
 with previous as (
   select m.question_set, row_number() over (order by m.created_at desc,m.id desc) as age
   from quiz_private.matches m
   join quiz_private.match_players p on p.match_id=m.id and p.player_id=player
   where m.content_scope=scope and m.question_set is not null
   order by m.created_at desc,m.id desc limit 5
 ), recent_usage as (
   select question.value->>'id' id, count(*) as times_seen, min(previous.age) as most_recent
   from previous cross join lateral jsonb_array_elements(previous.question_set) question(value)
   group by question.value->>'id'
 ), latest as (
   select distinct on(q.id) q.id,q.version,q.prompt,q.options
   from quiz_private.quiz_questions q where q.content_scope=scope
   order by q.id,q.version desc
 ), chosen as (
   select jsonb_build_object('id',q.id,'version',q.version,'prompt',q.prompt,'options',q.options) item
   from latest q left join recent_usage u on u.id=q.id
   where quiz_private.international_prompt(q.id,q.prompt)
   order by coalesce(u.times_seen,0) asc,coalesce(u.most_recent,999) desc,random()
   limit 10
 )
 select jsonb_agg(item order by random()) into result from chosen;
 return result;
end $$;

CREATE OR REPLACE FUNCTION quiz_private.async_manifest_recent(scope text,player uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE candidate record; used text[]='{}';picked jsonb='[]';
BEGIN
 IF scope NOT IN('bank-v72','bank-v73','bank-v74') THEN RETURN quiz_private.async_manifest_recent_legacy(scope,player); END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('async-history:'||player::text,0));
 -- Keep the existing last-five-match rotation, including history across versions.
 -- Prefer unseen IDs; overlapping concepts can never enter the same manifest.
 FOR candidate IN
 WITH recent AS (
  SELECT m.question_set,row_number() OVER(ORDER BY m.created_at DESC,m.id DESC) age
  FROM quiz_private.matches m JOIN quiz_private.match_players p ON p.match_id=m.id
  WHERE p.player_id=player ORDER BY m.created_at DESC,m.id DESC LIMIT 5
 ), usage AS (
  SELECT item->>'id' id,count(*) seen,min(age) age FROM recent,
  LATERAL jsonb_array_elements(question_set) item GROUP BY item->>'id'
 )
 SELECT b.*,q.prompt,q.options FROM quiz_private.online_bank_members b
 JOIN quiz_private.quiz_questions q ON q.id=b.id AND q.version=b.version
 LEFT JOIN usage u ON u.id=b.id WHERE b.dataset=scope AND quiz_private.international_prompt(q.id,q.prompt)
 ORDER BY coalesce(u.seen,0),coalesce(u.age,999) DESC,random()
 LOOP
  IF NOT(candidate.concept_keys && used) THEN
   picked=picked||jsonb_build_array(jsonb_build_object('id',candidate.id,'version',candidate.version,'prompt',candidate.prompt,'options',candidate.options));
   used=used||candidate.concept_keys;
   IF jsonb_array_length(picked)=10 THEN RETURN picked; END IF;
  END IF;
 END LOOP;
 RETURN NULL; -- Never silently widen to retired/v13 questions.
END $$;
COMMIT;
