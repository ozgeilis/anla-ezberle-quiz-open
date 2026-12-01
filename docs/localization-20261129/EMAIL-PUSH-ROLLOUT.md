# Bilingual email and notification rollout

## Hosted email checkpoint — 2026-11-30

After separate explicit owner approval, only the five Auth fields in
HOSTED-EMAIL-ENABLEMENT-PLAN.md were updated. The exact payload matched after the
HTTP 200 update, all nine existing redirects were retained, eight exact redirects
were appended, and site URL/all other Auth settings were unchanged. The owner
received English confirmation on iPhone and returned to Profile; the server
confirmed email verification/sign-in. A fresh password sign-in also succeeded.
TR confirmation and TR/EN recovery are pending separately. See
hosted-mail-application.json. The earlier two-migration approval below did not
authorize or perform this later Auth update.

## Hosted migration/Edge application — 2026-11-30

The owner explicitly approved only the two migrations and localized push Edge
plan. Hosted function/source hashes were rechecked immediately before applying.
push-dispatch version 13 is ACTIVE; its three source files match the approved
files exactly, with the existing verify_jwt=false and secret authorization intact.
The connector recorded the stored-room migration as `20261130062428` and the device
language migration as `20261130062433`; these map to the exact checked local files,
not newly authored SQL. The three final function hashes match their guarded target
hashes. Owners, ACLs, empty search paths, forced push-device RLS and its one existing
device record are retained. The new language column is non-null text, defaults to
Turkish and enforces tr/en. See backend-live-application.json.

No email template, redirect, SMTP, Auth, general push, main or store setting was
changed. Genuine bilingual device delivery and signed-in live gameplay acceptance
are still pending; the SQL/source postcheck is not a physical delivery test.

## Verified locally

The shared phone/manual language is a presentation preference, never an identity
or authorization claim. All existing signup gates, PKCE/callback verification,
password rules, cooldowns, provider operations and account deletion remain intact.
The full Auth source comparison reverses only three redirect hints and removes
that non-credential hint from duplicate-callback identity.

`check-auth-email-local.ts` starts temporary Auth v2.197.0 and Mailpit containers
against its own disposable database. It sends no external email, uses only
generated synthetic credentials in memory and deletes only its own containers,
database and role. Five native/web TR/EN/legacy cases pass confirmation, recovery
and actual password login. English resend, consumed/expired links and a foreign
PKCE verifier are tested. No credential or action URL enters the report.

An initial isolated setup lacked the Auth schema/search path; that harness problem
was fixed without changing the app. A subsequent English-template check revealed
that bare callback allow-list entries do not suffice for the query-bearing hints.
The successful fixture adds exact entries, not wildcard origins or paths.

The proposed per-device push migration passed 22 isolated assertions, including
repeated forward/rollback, enum validation, two-device languages, cross-account and
foreign-session rejection, unchanged ACL/RLS/owner/search path, unchanged profiles,
retained rollout configuration and rejection of unexpected function source drift.
All 23 existing push SQL checks pass both before and after it. This does not prove
physical notification delivery or permit enabling general push.

## Exact email preparation

Prepared files are under `supabase/templates/localization/`:

- `confirmation.html` and `recovery.html`: conditional Go templates.
- `subjects.json`: matching conditional subjects.
- `redirect-allowlist.json`: eight exact native/production-web entries to append.

English is selected only for the explicit English callback URLs. Turkish and
legacy callers retain Turkish copy. The generated `ConfirmationURL` stays intact;
the app does not construct tokens or alter another user's metadata to choose mail
language. The caller's copy hint never grants access. No SMTP or send hook is added.

Before requesting live approval, read and privately retain the exact existing
subjects, bodies, site URL, allow-list and SMTP/custom-template eligibility. The
browser currently cannot access the project in this chat; do not treat the local
templates as installed or claim hosted acceptance.

After the owner approves the exact diff: append only those approved URLs, save only
the two subjects/bodies, then accept TR/EN confirmation and recovery through the
existing app callback with disposable accounts and user-operated secret entry.
Restore the old templates/list if acceptance fails. Keep existing accounts,
sessions, providers, SMTP credentials, security limits and redirect entries.

## Exact push preparation

CLI-created `20261129211029_push_device_language_localization.sql` adds a private
`language` column with `tr/en` constraint and Turkish legacy default. Registration
remains restricted to a verified actor and its live session. A legacy refresh
retains that device's language. The worker adds language to its private claim;
notification data/navigation envelopes and retry/rate/authorization logic stay intact.

Read-only hosted metadata comparison on 2026-11-30 matched:

- `push_settings` before: `5ef9d0e9704a9ebeade7c9d554d61689902b812f28f659ea78685e1600c0097f`
- `push_worker` before: `605933045e1c2486fc68df85ce747735b44f372f5780f927b32920f996850e0c`
- No hosted language column existed. The migration rejects any source drift.

After separate scoped live approval, deploy the backward-compatible push worker
copy first, apply the hash-guarded migration, then verify two synthetic recipient
devices and an old client without changing the existing push rollout. Do not turn
on general push. Apply the existing live-contentScope proposal under its own exact
approval before accepting English live rooms.

Rollback restores exact original API definitions using `push-language-rollback.sql`
and the previous Edge code; retain the private language column and device records.
A rolled-back client must stop sending the new field. No user, score, XP, room,
report, device or opt-out record is deleted by this rollback.

## Remaining release conditions

No live change, merge, mobile package or store submission is performed here.
English content has agent editorial acceptance, but its final release acceptance,
real signed-in native acceptance, cross-language
online scoring/history, genuine localized OS notifications and existing SDK/system
prompt acceptance remain release gates. Browser/unit/isolated Auth success is not
physical iPhone or Android acceptance.

Primary references: [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates),
[redirect allow-lists](https://supabase.com/docs/guides/auth/redirect-urls),
[free-tier template eligibility](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier).

## Exact live-only approval scope (prepared 2026-11-30)

The current hosted push-dispatch version 12 was read using the Supabase connector.
Both deployed source files match the frozen release base byte-for-byte. The index
entrypoint, secret-based worker authorization and existing verify_jwt setting are
preserved. No secret was retrieved, created, transmitted or written. The live_view
and two push function hashes above also match their expected prior definitions.

The requested next scope is ONLY: (1) backward-compatible localized push Edge
source; (2) the stored-room contentScope migration; (3) the per-device push language
migration. No email template, redirect allow-list, SMTP, Auth provider, registration,
RLS policy, general push enablement, Android binary/channel, main or store changes.
The shared backend returns additive fields to compatible clients on either OS.

Exact file hashes:

- `supabase/migrations/20261129190033_live_content_scope_localization.sql`: `5cad581e17f074afcafdc48063e6358d257d04ca01696d39238bb6c9a9c63471`
- `supabase/migrations/20261129211029_push_device_language_localization.sql`: `b81a22eecc4ea2d2c25db739e7fc23aec6948de98b403aeaa02812e641eebe0f`
- `docs/localization-20261129/live-content-scope-rollback.sql`: `ddb3ceb61b892abb46d759c543bccc3e6b6ca26c48af1c0745600abf40e16ddd`
- `docs/localization-20261129/push-language-rollback.sql`: `6cd6a00df1622a086c12b7e73c05a96f0c1880e0aff619b618c7a8efe0fbac08`
- `supabase/functions/push-dispatch/index.ts`: `21a463c7661c211e6c9c553c62076d0cc70086a787f03992004c8311b2c30b5d`
- `supabase/functions/push-dispatch/handler.ts`: `9ccfdf6e735efcf47485600241cdcd478f15bf156a09e1344f758b4c1b5f3489`
- `supabase/functions/push-dispatch/copy.ts`: `7beff61041791c1fe3359c83f11af65b95f9b565cad4c85c9f8033b43334ea11`

Apply only after separate explicit approval. Recheck hosted function and Edge source
hashes immediately before mutation; stop on drift. Validate the existing actor and
RLS guards and additive fields with read-only metadata after application. Genuine
bilingual live/push delivery still needs controlled acceptance. On failure restore
the exact previous function/Edge sources; preserve the private locale column,
users, sessions, device preferences, XP, scores, rooms and opt-outs. No automatic
rollback deletes a record.
