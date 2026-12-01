# Online language presentation checkpoint

This is incomplete development work. It is not signed-in bilingual or physical-device acceptance.

Current checkpoint (2026-11-30): all 3,000 translations have agent content review,
so new English games are available for acceptance. The separate release gate is
still false. The owner-approved stored-room contentScope migration and device
push-language migration are now applied; push-dispatch version 13 is active.
Exact source/postcheck evidence is in backend-live-application.json. General push
is still OFF. Neither hosted bilingual gameplay nor OS delivery has passed simply
because the schema/source checks passed. Older checkpoint notes below describe
the development history and are superseded by this paragraph where applicable.

## Async duels

OnlineScreen now uses an exact v74 question projection. It requires the stored match
scope bank-v74 and matching canonical question ID, version, original prompt and all
four option ID/text pairs. The server option order is retained. The active prompt
result contains only the original prompt fields; it never adds an answer key or
explanation. Answer requests still send the existing option ID and request UUID.

Completed review additionally requires the server's released review at the same
index, matching ID/version, correct option and original explanation. A matching
translation may change the displayed text only; older banks, mismatched versions,
unapproved content and missing/reordered review entries show explicit unavailable
copy. Historical server records are never replaced or rewritten.

No application call opts into drafts. Unit fixtures use an explicit allowDraft
argument to exercise projection; they do not promote a translation. English create,
join/start and rematch controls now require the complete content-reviewed bank;
publication still requires the separate release gate. Existing/restored server matches can still be read; unavailable
English questions do not render an invisible answer timer or silently use Turkish.
Server time and expiry remain authoritative and are not paused by this client view.

## Live rooms

118 typed TR/EN key pairs cover guest/lobby/settings, invites, connection/error
notices, scoring/results, podium labels, leave confirmation and accessibility labels.
Topic, difficulty/stage and badge IDs stay canonical. The podium's existing sort
locale, ties, timers, room eligibility, reward calculations and transport are intact.

LiveRoom now accepts optional contentScope metadata. The exact hosted response was
inspected read-only and still omits this field. A hash-guarded additive migration
and exact inverse are prepared locally; the isolated SQL fixture must pass before
any separate hosted approval is requested.

The view projects English only for explicit bank-v74 scope and exact original
prompt, version and shuffled option ID/text pairs. A current review must be the
actual room review in playing/reveal phase for the actual current question. A
history review must be an actual entry in a completed room. Both require matching
canonical answer key and original explanation. Prompt projection adds no answer
key. Normal application calls reject drafts. Missing scope, old banks and mismatched
or unapproved text show unavailable copy; no Turkish fallback is introduced.

English new-room/join/start/replay controls require the complete content-reviewed
bank. Incoming/restored room handling remains unchanged; this is not a hosted
membership restriction. The original transport/domain code and command bodies are
preserved. LiveRoom's only type addition is optional contentScope; a source comparison
removes that exact addition and verifies that all previous type bytes remain equal.
The existing 39 operation callback AST comparisons continue to pass. The answer-receipt announcement now takes view-supplied translated copy;
full signed-in bilingual/native accessibility remains unaccepted.

## Round preference changes

An ephemeral React own-state binding retains the question language for a mounted
active async round or started live room. Lobby preferences remain changeable. A
preference change does not remount the Auth/game tree, replace question IDs, reorder
options, send an answer or change the stored match/XP schema. A different round gets
the current preference. No persistent cross-process round-language migration is
claimed; cold-mount/restored-match and native acceptance remain pending.

The state adjustment uses React's documented conditional own-state pattern, avoiding
an effect that briefly renders the previous round's language. React render fixtures
exercise preference changes, a second round and return to the lobby. These are not
physical-device tests or hosted Auth/duel acceptance.

Reference: [React useState: storing information from previous renders](https://react.dev/reference/react/useState#storing-information-from-previous-renders).

## Verification limits

The local 51-test localization/live-room/timer/ad-completion suite, TypeScript and
whole-repository lint passed. Unit cases cover hidden review, shuffled server options,
older scopes, drifted prompt/key/explanation, unchanged payloads and round bindings.
Actual three-locale Chromium guest live-room/code-preservation checks are added for
this checkpoint's CI. No login credentials are submitted or hosted requests allowed
by the browser fixture. Full English 10-question rounds and differing-language
opponents remain unaccepted. readiness.json remains false.

## Latest local proof and first SQL attempt

The 41-test localization/live/timer/ad-completion selection, TypeScript and whole
repository lint pass for the live projection. It tests source mismatch, absent/old
scope, draft rejection, original server option order, actual released-review object
identity, changed key/explanation rejection and unchanged source payloads. The first
SQL CI attempt failed on a synthetic bank activation lacking fixture-only content
approval. The fixture correction is inside the rolled-back isolated transaction;
no hosted bank/flag changed. The new SQL rerun is pending.

Real Chromium at commit 13a48e8 passed tr-TR/en-US/fr-FR guest views, device/manual
language behavior and live invitation-code preservation. This does not exercise
signed-in English live gameplay. All English release-readiness gates remain false.

The corrected isolated fixture passed in run 46299555988 at d60eccc. The forward
field, repeated application, exact rollback, unexpected-definition rejection,
pre-reveal secrecy and original room/profile/reward records all passed. The same
code passed full localization/browser CI 46299555976. This supersedes the pending
SQL rerun note above; no hosted migration or release flag was applied.

## Complete draft bank and prototype presentation

All 3,000 English question drafts are present, but runtime continues to require
release approval. Demo lobby/results, banner captions and the spoken live
acknowledgement use the dictionary too. A two-player automated demo fixture
plays 20 answers through the real duel machine with explicit unit-only draft
projection; the unchanged canonical results are 1,000 and 900. It is not
physical or hosted game acceptance. The English demo renderer no longer forces
Turkish and rejects missing, historical or unapproved English content explicitly.

The shared language preference is not yet a hosted per-user/per-device push
language. In-app invitation/notification presentation is translated; remotely
rendered operating-system push payloads must not be called accepted in English.
Do not enable general push, change device ownership, or write language metadata
on a hosted service without the separate rollout plan and approval.
