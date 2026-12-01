# Server, identity and migration boundary

This document retains the preparation history below. The separately owner-approved
2026-11-30 deployments are now applied: the additive stored-room contentScope
migration, device-language migration and push-dispatch v13; then the exact
five-field hosted email plan. Their actual receipts are backend-live-application.json
and hosted-mail-application.json. General push, provider/signup policies, RLS,
profiles/XP, main and stores were not changed. English hosted confirmation and
subsequent real password login passed on iPhone; remaining genuine acceptance is
not implied by the deployment.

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
English confirmation/recovery copy is prepared in `email-templates.draft.json`;
language selection and exact conditional templates are now implemented locally; hosted installation and acceptance have not occurred.
Do not claim the confirmation/recovery email is English merely because its app page is.
A later template plan may use a user-controlled presentation-language value, validated
against tr/en, solely for rendering; it must never determine authorization/RLS. Hosted
email/hook/template changes and any user metadata write require the relevant separate
approval under the no-live-mutation boundary.

The current official [template variables](https://supabase.com/docs/guides/auth/auth-email-templates)
include the generated confirmation URL and user metadata. Keep the generated URL
intact; these draft bodies do not reconstruct token, hash, action type or redirect
parameters. Do not place user metadata in authorization or RLS decisions. The
official [Send Email Hook](https://supabase.com/docs/guides/auth/auth-hooks/send-email-hook)
can localize mail, but replaces the built-in sender; adding a hook solely for
this task is not yet justified.

Before any hosted rollout:

1. Capture existing confirmation/recovery subjects, bodies and redirect allow-list
   privately for rollback; never commit a real confirmation URL or token.
2. In isolation, validate a tr/en-only presentation value from new signup and
   authenticated preference updates. Never update another account or infer phone
   language from IP. Existing accounts without a value need an explicit legacy
   fallback; an anonymous reset cannot safely assume the caller owns the account.
3. Verify each real local email action through the existing PKCE/callback flow,
   including resend, wrong/expired links, both languages and unchanged cooldowns.
   Plain HTML rendering is not proof of successful Auth exchange.
4. Obtain separate approval for the exact hosted template/preference plan. Restore
   prior templates if acceptance fails; keep users, sessions and Auth security.

The draft does not enable SMTP, confirmations, signup, a mail hook or a user-data
write. Hosted English email acceptance remains a release blocker.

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

## Remotely rendered notification copy

In-app notification cards translate stable notification kinds while preserving
actor names, IDs, recipient ownership and read state. That does not translate
a push payload already rendered by a server. Before claiming full native
English notification support, prepare a tr/en-only presentation preference
scoped to the existing device registration, with authenticated ownership,
legacy fallback and two-account/device-isolation tests. The server must use
trusted event kinds and canonical IDs, not accept arbitrary client notification
text. Preserve opt-outs, blocked-player rules, deduplication, links and quiet
behaviour. No hosted schema, registration, general-push flag or sender changes
are made in this PR; any proposal needs isolated acceptance and live approval.

## 2026-11-30 implementation update

The earlier Auth metadata and push planning notes above are superseded by the narrow
implementation in [EMAIL-PUSH-ROLLOUT.md](EMAIL-PUSH-ROLLOUT.md). Email copy uses exact
TR/EN redirect hints and conditional Go templates; no user metadata is written. Five
actual isolated Auth/SMTP cases pass PKCE confirmation, resend, recovery and password
login; consumed/expired and foreign-verifier cases are rejected.

Per-device push language registration, private claim copy and a hash-guarded migration
are prepared. Twenty-two isolated SQL checks plus all 23 prior checks before/after pass.
Hosted function hashes matched read-only; no hosted migration, Edge deployment, SMTP,
Auth template, allow-list or general-push setting changed. Native delivery remains
unaccepted. The exact plan and API rollback are in the linked document.
