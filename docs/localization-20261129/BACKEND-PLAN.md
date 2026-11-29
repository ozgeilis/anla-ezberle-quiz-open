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

LiveRoom now accepts an optional contentScope response field for compatibility with
older servers. The exact hosted definition was inspected read-only before preparing
the additive contentScope field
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

The CLI-created migration `20261129190033_live_content_scope_localization.sql`
now prepares the additive response field, with an exact prior/next function hash
guard and an inverse rollback in `live-content-scope-rollback.sql`. It is not
applied to any hosted project. Isolated SQL verification passed at d60eccc / CI 46299555988; the live
client projection is wired but rejects missing scope and unapproved drafts. Never
infer v74 from current flags.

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
The additive response field is prepared locally and requires isolated
verification plus separate live approval. The current global dataset is not safe
proof of an old room’s content identity.

## Local forward/rollback acceptance fixture

The existing isolated v74 runner now tests old v73 and new v74 rooms in answer,
reveal and completed phases. It compares every original response field except
serverNow, checks pre-reveal secrecy, snapshots room/answer/reward/profile rows
and function/table ACL, RLS and search_path, runs the migration twice, runs its
inverse twice and tests rejection of an unexpected function definition. All
fixture writes are inside a rolled-back transaction on the isolated CI database.
No translation table, answer-key endpoint, auth/provider/registration change,
production command or automatic hosted rollout is added. The original Supabase
files remain protected; only these two new proposed SQL files are excluded from
the immutable-source comparison. CI 46299555988 passed at d60eccc, including exact original-field comparison,
record/security snapshots, idempotent forward/rollback and unexpected-source
rejection. This is isolated SQL proof, not hosted or physical bilingual acceptance.

Primary guidance: [Supabase function security](https://supabase.com/docs/guides/database/functions)
and [local database testing](https://supabase.com/docs/guides/local-development/testing/overview).

The first isolated CI attempt (46298764940) reached the new fixture but rejected
its test-only global-bank switch with “Explicit content release approval required”.
The corrected fixture grants approval to its synthetic v74 bank only inside the
rolled-back transaction. That correction is not a hosted release approval.
