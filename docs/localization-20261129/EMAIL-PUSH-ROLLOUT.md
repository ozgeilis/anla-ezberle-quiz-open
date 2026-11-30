# Bilingual email and notification rollout — prepared, not authorized live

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
