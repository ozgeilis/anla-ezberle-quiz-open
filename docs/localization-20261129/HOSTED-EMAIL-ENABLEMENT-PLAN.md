# Exact hosted bilingual email enablement — not applied

Project: Frankfurt `mqyuihiobkomjfipxehj`. This scope requires the owner's separate
live Auth approval; the previous two-migration/push approval does not cover it.

## Actual read-only comparison

The existing authenticated Supabase CLI v3.4.0 `config pull --dry-run` succeeded:
no local or hosted setting was written. The official Management API was then used
with the existing CLI credential to read only the needed current template/URL
fields into a private backup. No token, SMTP password or provider key was exported,
printed, generated or stored in the repository. Redirects were disabled on the
credential-bearing API request. The current SMTP is custom, consistent with the
owner's observation; the Free plan therefore supports customized templates.

Current confirmation/recovery subjects and bodies are Turkish, with the previous
Anla & Ezberle branding. The site URL is the existing production Vercel origin.
There are nine existing redirect entries, including old native/QA entries; this
plan does not remove or widen them. Full old HTML and the exact old list are kept
privately for rollback. Only non-secret field hashes are in hosted-email-exact-diff.json.

## The ONLY five API fields to update

1. `mailer_subjects_confirmation` — generated TR/EN subject.
2. `mailer_templates_confirmation_content` — generated TR/EN body.
3. `mailer_subjects_recovery` — generated TR/EN subject.
4. `mailer_templates_recovery_content` — generated TR/EN body.
5. `uri_allow_list` — retain all nine current entries in order and append the
   eight exact native/production-web TR/EN callbacks from
   `supabase/templates/localization/redirect-allowlist.json`.

The prepared canonical JSON payload SHA256 is
`049bd9fa0f854193e5ccb18a4eb1fef0be4618ea234978322c4b6e5932760453`.
The exact four field changes and allow-list before/after hashes are recorded in
hosted-email-exact-diff.json. The payload and inverse contain ONLY these five keys.

Templates retain the actual current layout, single-use/expiry advice and the
generated `{{ .ConfirmationURL }}`. Branding becomes İslami Quiz / Islamic Quiz.
English copy is selected by exact approved English callback addresses; Turkish
and legacy callers use Turkish. No user metadata writes, alternate proof/token
format, new sender/service or registration/authentication bypass is introduced.

Do not modify site URL, SMTP host/port/user/password/sender, providers, hooks,
signup restrictions, session security, rate/expiry settings, RLS, general push,
app binaries, main or stores. Store approval/publication is a separate later step.

## Proof before applying

The six targeted email/push tests passed. Actual isolated Auth v2.197.0 + captured
SMTP passed five EN/TR native/web/legacy confirmation-and-recovery cases with the
new actual-layout templates, real password login, resend and consumed/expired/
wrong-PKCE rejection. No live mail was sent by that fixture. Its evidence is in
auth-email-hosted-layout-acceptance.json. Native iPhone/Android runtime source is
unchanged by these email-template assets; no second QA native build is required.

## Apply only after approval; stop on drift

- Re-read the current config immediately before mutation. All five old values
  must exactly match the private backup; site URL must match too. The private
  hash guard over every other setting must still match. Stop on any drift.
- PATCH only the five reviewed keys through the official project-specific API.
  Never run a broad `config push` using the local-stack configuration.
- GET again; verify every updated field exactly equals the approved payload,
  site URL is unchanged and the other-settings guard matches. Keep SMTP/provider
  credentials out of payloads and logs.
- Accept genuine TR/EN confirmation and recovery through the app using only
  owner-controlled test mailboxes/accounts. The owner enters any new password
  and operates email links. Do not treat local SMTP capture as hosted delivery.
- If acceptance fails, restore only these five original values after a drift
  check. Retain accounts, sessions, XP and game records. No account is silently
  deleted as part of rollback; dispose of any named test account only through an
  explicitly authorized normal deletion flow.

This document is a concrete reviewable live-change plan, not evidence of hosted
installation or a request to open general signup.

Primary references: [Auth email templates](https://supabase.com/docs/guides/auth/auth-email-templates),
[read Auth config](https://supabase.com/docs/reference/api/v1-get-auth-service-config),
[update Auth config](https://supabase.com/docs/reference/api/v1-update-auth-service-config),
[read-only config comparison](https://supabase.com/docs/guides/local-development/config-as-code).
