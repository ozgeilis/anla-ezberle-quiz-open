# Online language presentation checkpoint

This is incomplete development work. It is not signed-in bilingual or physical-device acceptance.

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
join/start and rematch controls remain unavailable while the global English release
gate is incomplete. Existing/restored server matches can still be read; unavailable
English questions do not render an invisible answer timer or silently use Turkish.
Server time and expiry remain authoritative and are not paused by this client view.

## Live rooms

118 typed TR/EN key pairs cover guest/lobby/settings, invites, connection/error
notices, scoring/results, podium labels, leave confirmation and accessibility labels.
Topic, difficulty/stage and badge IDs stay canonical. The podium's existing sort
locale, ties, timers, room eligibility, reward calculations and transport are intact.

The existing LiveRoom contract does not expose a dataset/bank identity. English
question/history presentation therefore displays unavailable copy instead of
assuming that a restored room belongs to the globally current bank. English new-room,
join/start and replay controls are guarded while English readiness is incomplete.
Automatic incoming/restored room handling is unchanged; this is not a server-side
membership restriction. No hosted contract or flag was changed.

The source-protection inventory was narrowed from the entire live directory to its
transport, types and domain rules so the requested view can be translated. Five live
operation callbacks (share, WhatsApp, copy, settings change and availability) retain
their original ASTs, alongside the existing 34 operation checks. This change does
not declare the whole LiveScreen byte-identical.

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
