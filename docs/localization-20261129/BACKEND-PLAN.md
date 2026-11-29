# Server, identity and migration boundary

No live query that mutates data, migration, provider toggle, flag, Auth session,
profile/XP update or content upload was performed for localization.

## Presentation overlay first

Localizing the packaged canonical v74 content does not require a new Supabase table.
Keep the same bankVersion/question ID/question version/option IDs and server request
bodies. Use only fully approved translations matching the exact content version.
Never localize a historical v1-v73 record using current v74 just because its ID matches.
A missing historical translation needs a localized unavailable explanation, not silent
replacement or a modified answer key.

Async responses already include `OnlineMatch.scope` (bank-v74). The adapter compares
canonical prompt, version and original option ID/text pairs and then returns translated
presentation in the server's order. The server still grades its stored option IDs.
Explanations may be localized only when the server has actually released the review.
Do not add correct-answer data to an active prompt response.

The exact async adapter is now wired into the view. English review additionally
checks the server-released original explanation and answer key before projecting
text. Default runtime calls reject drafts. This does not require a new table or
server request field and does not establish hosted bilingual acceptance.
Live English content remains explicitly unavailable until dataset identity is
resolved; the new view guard is not a hosted permission or membership change.

LiveRoom currently has no dataset/bankVersion field in its public type. Latest known
quiz_private.live_view response must be inspected against the exact hosted definition
before a change. A conservative future proposal is an additive contentScope field
mapped from the room's stored dataset, never from the globally current dataset.
Existing room manifests, answers, keys, rewards, history and RPC permissions stay intact.

## If the live contract needs the additive field

1. Capture/hash the exact existing live_view definition read-only; stop on drift.
2. Prepare a forward migration adding only contentScope to its JSON response, retaining
   actor checks, reveal timing, SECURITY DEFINER search_path, grants and RLS unchanged.
3. Run isolated SQL/HTTP tests on old v73 and new v74 rooms; compare pre/post prompt,
   option order, timer, answer acceptance, scoring, XP and history hashes.
4. Test TR/EN opponents, missing translations and pre-reveal response secrecy.
5. Present exact migration/rollback hashes for separate live approval. Not authorized
   by this task. Do not create a public translation table with correct answers.
6. Rollback restores the exact previous response definition. It never deletes a room,
   translation, user, answer, score or reward; new clients must handle absent scope.

No migration file is supplied as already validated or applied: that contract change
has not yet been implemented or tested. It may be avoidable only if source/version
identity can be proved by the existing response; do not infer v74 from current flags.

## Auth emails

App labels and email body templates are different systems. Existing verified sessions,
PKCE, nonce, callback validation, recovery and account deletion must stay unchanged.
English Supabase email templates/custom mail localization have not been implemented.
Do not claim the confirmation/recovery email is English merely because its app page is.
A later template plan may use a user-controlled presentation-language value, validated
against tr/en, solely for rendering; it must never determine authorization/RLS. Hosted
email/hook/template changes and any user metadata write require the relevant separate
approval under the no-live-mutation boundary.

## Read-only hosted contract inspection (2026-11-29)

The active Frankfurt project `mqyuihiobkomjfipxehj` was verified using the project
inventory. A metadata-only SELECT of `pg_get_functiondef` confirmed that hosted
`quiz_private.live_view(uuid,uuid)` matches the checked-in 20261024000200 definition
after normalizing outer whitespace and the SQL-file terminal semicolon. It reads each stored room dataset,
but its response exposes no dataset/contentScope/bankVersion identity. No user,
room, answer or credential data was queried; no hosted statement mutated state.
The proposed additive response field remains unimplemented and requires isolated
verification plus separate live approval. The current global dataset is not safe
proof of an old room’s content identity.
