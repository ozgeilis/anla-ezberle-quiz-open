# Independent live-room pace — approval candidate, 2026-12-01

The owner requests that an answer immediately open that player's next question,
with the early finisher waiting and results opening only when all participants
finish. This supersedes the shared-clock native acceptance still in progress.
The installed native QA has NOT been changed by this work.

## Behavior and compatibility

- New clients request timingVersion 3. Only their newly created rooms opt into
  pacingVersion 1. Existing rooms and older Android Alpha clients keep pacing 0
  and their frozen timing; no old room is converted or replayed.
- Each player has a separate server-owned cursor and 20-second question deadline.
  A valid early answer immediately starts their next question's deadline. No
  per-question five-second reveal period is added in this mode.
- The early finisher receives `waiting`, no question, score, reward, explanation,
  answer key or review. All roster participants must finish before the existing
  final grading/XP/bonus rules execute once and the stored review opens.
- A timeout counts as unanswered. During disconnection the remaining server
  question clocks continue and expire; a disconnected opponent cannot leave the
  game waiting forever. Reconnecting cannot reset a clock or reopen an answer.
- Shared question snapshots, option IDs/order, contentScope, language projection
  and grading keys remain unchanged. TR and EN players may be on different
  positions without changing scoring. Explicit existing host cancellation and
  account-erasure rules remain in force.
- Duplicate answers/retries are locked by the existing request/position identity
  and room transaction lock. No new ad, Auth, bank, XP or account feature is added.

## Exact hosted scope requiring approval

Project: existing Frankfurt `mqyuihiobkomjfipxehj` only.

1. Recheck deployed sources against the reviewed preconditions. The three SQL
   source MD5s are `60abe935ee2bfd517f14b3745d5e7420` (advance),
   `6e400df03cc1ad931968cd6912f97061` (view) and
   `a130dbe4f25bbac8c2086bd49d04630e` (command). Abort on drift.
2. Apply `supabase/migrations/20261201071350_live_independent_progress.sql`, SHA256
   `63e2cedc64acbb285e222833e73ca71e0b142cccb30851da8a8e3ab5ed0f926b`.
   It adds a frozen room protocol version, three per-member progress fields,
   private helpers and bounded branches in the reviewed existing functions.
   Existing record fields are not rewritten. `independent_enabled` defaults false;
   staging does not activate the new mode.
3. Update only the existing `online-duel` Edge handler with
   `supabase/functions/online-duel/index.ts`, SHA256
   `e8c84fe61bc53d03a403f0837ea27aa8c707c93c6160d3ce5b46bfc95ce98fce`.
   Current deployed version 25 matches the reviewed baseline except trailing
   whitespace. The only functional difference is accepting `timingVersion` on
   existing room operations. Keep `verify_jwt: false` and the handler's existing
   verified `auth.getUser` check, authorization, request whitelist and CORS intact.
   Do not change secrets, other functions or provider settings.
4. Verify hashes/ACL/RLS/old records before setting only
   `quiz_private.live_config.independent_enabled=true`. This admits only opt-in
   new-client rooms; old clients keep their existing room behavior. No test game
   or real account modification is included in this schema/Edge activation scope.
5. Fresh native QA acceptance remains mandatory afterward. Preparing/signing a
   new exact-source local QA update and any additional use of the operator's
   account require their own concrete scope; the previous permission was for one
   game only. No physical acceptance is inferred from these SQL tests.

No main merge, public web publication, IPA/AAB, store upload, Android Alpha change,
Auth/email/RLS policy change, general push, new account or account deletion is
part of this approval. Existing earlier backend approvals do not cover this new
room protocol, so no hosted mutation has been performed.

## Evidence

- 555 automated tests, zero failures; whole-project TypeScript and ESLint passed.
- Isolated SQL: real countdown; A answers ten immediately while B remains on
  question one; early finisher waits; both finish opens results; deadline/timeout,
  retry, resume, no pre-finish key/score leak and single reward verified.
- Candidate starts dark. Disabling new creations does not interrupt active rooms.
- Existing 20-second synchronized/async contracts and account-erasure guards pass
  after the new migration. Exact snapshots show staging and rollback preserve
  old records, legacy views, function owner/ACL/search_path and table RLS.
- Isolated disconnected-player clocks expire without fabricated answers or XP.
- English/Turkish projection tests preserve IDs and reject early independent
  reviews in both languages. Original 3,000 Turkish questions are unchanged.
- Browser and physical-device acceptance of this NEW flow are pending. Earlier
  gameplay/ads/Auth observations apply only to their recorded older QA source.

## Rollback

First set only `independent_enabled=false`, retaining compatible helpers/Edge
while all opt-in rooms drain. This stops new creations without cancelling rooms
or deleting answers/results. Prefer this stop switch for a routine rollback.

Only after **every** pacing-1 room is terminal, the separately reviewed
`independent-live-rollback.sql` (SHA256
`07c055fa9b1b167dfdd7ab99849dcb9924fb590f5a8abd91db80045b4a57b144`)
can restore the three exact old function bodies. It rejects active-room or source
drift and retains additive columns, historical records and private helpers.
The isolated test confirms both active-room refusal and exact old-view/security
restoration. No destructive column/table rollback is proposed.
