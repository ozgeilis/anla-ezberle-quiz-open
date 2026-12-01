# TR / EN localization — application acceptance recorded

## Current status — 1 December 2026

All 3,000 English question/option/explanation payloads have been compared with the
frozen Turkish bank; publication metadata now accepts those exact reviewed
payloads. Question texts, IDs, answer keys and Turkish originals were not changed
by that metadata transition. `PUBLICATION-CONTENT-ACCEPTANCE-20261201.json` binds
this decision to the payload hash and the existing native/hosted acceptance.
Independent religious-expert approval and VoiceOver coverage are not claimed.

The application-source release check passes. This does **not** mean that store
forms, UMP publication, a production binary or public release are complete. The
owner has now requested integration of premium UI branch
`feat/premium-ui-20261201` (inspected head `2a96a9b`) with the bilingual and
independent-room work. Prior device observations remain evidence for that tested
baseline, not proof of the forthcoming combined UI. Only affected integration
checks will be repeated; no further operator-account game is authorized.

Main and both production stores remain unchanged. Source below records historical
checkpoints and their contemporary limits; this dated status supersedes their
old incomplete-content counts. The owner's latest iOS/Android combined-release
request authorizes review submission only after combined checks pass; manual
public release still needs separate approval.

The owner confirmed the currently published iOS UMP message has Turkish as its
default and English as its other language. A change of the iOS default to English
has been requested to align unsupported-device-language fallback; publication of
that change has not been verified. Current private store forms/build ceilings
remain unread because local browser access is unavailable.

## Historical checkpoints

## Current checkpoint (2026-11-30)

Runtime remains `3a02946`. Both original CI runs passed (554 tests and real
Chromium language/gameplay checks). The later `4b35495` isolated server run
46419778580 passed; its localization run 46419778737 passed TypeScript, lint,
question checks and all tests, but the browser check falsely matched the Turkish
substring `hangi` inside English `changing`. The test now matches whole words
and includes positive/negative controls. The corrected checkpoint `0e62116`
passed full localization/browser CI 46421905447 and isolated server/Auth CI
46421905441, including 554 tests and actual browser gameplay.
No application runtime change was made for that test correction.

The exact owner-approved five-field hosted email rollout was applied with HTTP
200 and verified against the approved payload. Site URL and all other Auth
settings remained unchanged. The owner received the English confirmation email
on iPhone, opened Profile through its native link, then signed out and signed in
with the new password. Server confirmation/sign-in checks agree. English and Turkish recovery also succeeded through owner-operated native
password save/login. Turkish confirmation also passed: owner reported Turkish mail and a same-iPhone Profile return; the server verified confirmation/sign-in. All four hosted mail paths are accepted. See hosted-mail-application.json
and IPHONE-ACCEPTANCE-20261130.md.

The single Android cloud QA APK is downloaded and checked: 3,000 question IDs,
real public client configuration, test ad units only and native localization.
The existing emulator had a different local QA signature; a signature-only
variant using its existing QA key installed successfully without uninstall/reset.
The first launch in English preserved the existing two games, score and XP; manual
TR/EN selections survived relaunch. Five consecutive English rounds / 50 questions reached results without relaunch;
the final question of round five used a genuine timeout. Progress updated and
the process identity stayed the same. This is emulator gameplay proof, not a
five-ad-impression or physical Android claim. See ANDROID-ACCEPTANCE-20261130.json.
An additional genuinely offline English round reached a saved result; prior
emulator Wi-Fi/mobile settings were restored. No store upload occurred.

3,000 content-reviewed English translations, 0 release-approved; 1,455 typed UI
keys. Original TR/IDs/keys/references remain intact. Native specialist review,
Three explicit font/spoken-form cases, bilingual signed-in online acceptance and final store/SDK-language checks remain. General push is OFF and unchanged; physical push delivery is not claimed.
No main merge, bilingual production package or publication has occurred.

## Source inventory

- Fresh main: `61868e3e7afbb4ff50e9d1157cabdd3614c90ada`.
- Isolated branch `feat/tr-en-localization-20261129`, base
  `0853302b025adba832d93a25f21755040c06e64f` on the tested Android Production
  branch, itself containing iOS integration `b172111`. This avoids starting from
  the older main. No other worktree was reset or edited.
- Existing open stacked PRs: #25 → #26 → #28 → #30; #33 is based on its own
  integration base and contributes v74/Quick Play. They were inspected, not merged.
- Existing localization was only `src/localization/tr.ts` for branding/tabs.
  No English bank, localization branch or reusable bilingual engine was found.
  The old `tr` export remains compatible and its tab labels now use the same central dictionary.
- Canonical 3,000 questions: `src/content/questions/questions-v74.ts`.
  `registry.ts` resolves historical banks separately. Option orders and canonical
  option IDs control grading; array index must never be assumed to mean `o1..o4`.
- `OnlineMatch.scope` carries bank-v74; live-room types accept optional contentScope, but the hosted response still omits
  dataset identity. Server grading uses stored manifests/option IDs, never translated
  prose. Backend transition options are in BACKEND-PLAN.md.

## Implemented foundation

- SDK58-compatible official `expo-localization` 58.0.5, with only its rtl-detect
  dependency added. Existing dependency specifiers and all original lock resolutions
  stay unchanged. Frozen install succeeded. No SDK upgrade.
- First preferred **language**, not region: tr → tr; en → en; any other first
  language → en. No IP lookup or location permission. Manual selection wins over
  future device-language changes and is stored under a separate language key.
- Shared React context and serialized durable preference writes, including failed
  read/write handling and protection against a late read overwriting a new choice.
  Existing Auth/game providers are not keyed/remounted on language changes.
- Settings selector; centralized typed TR/EN keys; home, tab navigation, title plaque,
  player-header labels, settings-menu labels and help/data explanatory copy.
- Category catalogue, stable category/topic names, difficulty selection and quiz
  preparation UI now use the shared dictionary. Preparation status keeps its
  original Turkish text and eligibility; a stable presentation key was added.
  Category changes raised the dictionary to 147 keys; the subsequent Auth
  presentation batch raises it to 277. The English launch guard remains active.
- English is explicitly labelled a development preview. English new solo rounds are
  blocked until content and integration readiness pass, rather than silently playing
  Turkish questions. Remaining screens and online game presentation are not complete.
- Question presentation adapters validate bank/version and option identity. Drafts,
  missing and mismatched versions throw a typed unavailable error; no Turkish fallback.
  An online prompt projection returns only prompt/options, never adds answer/review
  fields. It retains the server's shuffled option order and does not mutate payloads.
- Round-language binding is integrated into solo, mounted demo, async and live
  presentation. Full end-to-end mid-round/cold-process acceptance is still pending.
  Existing active Turkish question records have not been rewritten.

## Controlled content batches

Initial sample: 80 English **drafts** in four JSON files, 20 per category; each contains 6 easy,
7 medium and 7 hard questions. Every draft includes prompt, four option texts,
explanation, source SHA256 and review provenance. Original references are inherited
unchanged from the canonical question. See GLOSSARY.md and translation-status.json.

Four subsequent batches add 20 distinct drafts per original category; a second set
of 20 per category brings the total to 240; a third batch of 20 per category brings it to 320. The batch
exporter skips every existing draft and refuses to overwrite prior evidence.

At the historical 640-draft checkpoint, all 640 were compared against the frozen Turkish wording while drafting. Identity,
source fingerprint, source version, distinct option text, correct-option identity
and interpolation validation passed. These checks are not proof of religious or
linguistic correctness. Independent expert approval: zero; release-approved English
questions: zero. At that checkpoint, 2,360 questions had not yet been translated. No fake
English copies, source regeneration, per-language IDs or answer-key changes were made.

The initial sample intentionally includes old corrected option-ID arrangements;
explicit semantic regression cases include As-Samad, mutual pleasure in 98:8,
Al-Biruni's birthplace and Izhar. Technical recitation terms, historical formal
names and narration terminology still need focused editorial review before approval.

## Reproducible checks

- `pnpm localization:check`: validate existing drafts and TR/EN message parity.
- `pnpm localization:release-check`: intentionally fails while any content/integration
  requirement is incomplete; it is not a successful release gate.
- `tsx scripts/localization-inventory.ts`: remaining UI candidate inventory. It is
  not a certified completeness percentage: dynamic templates, generated labels,
  backend responses and email templates need additional review.
- Existing Turkish browser fixtures now request `tr-TR` explicitly rather than
  depending on the test runner's device language. A separate localization workflow
  exercises tr-TR / en-US / fr-FR and persistence; its result must be checked, not
  inferred from the manual browser session. No production language override was added.
- `protected-source.json`: frozen banks, game engine, scoring, persistence schema,
  Auth transports/verification, ad policy/runtime, live requests/rules, backend and
  store-build configuration stay byte-identical. Narrow caption/spoken-copy/type
  exceptions are recorded in protected-source.json and separately compared.

## Browser observations

Actual local Chrome at 127.0.0.1:8159, no browser-generated translation:

1. First fresh browser context displayed Turkish.
2. Settings → English changed the preference and kept it after reload.
3. Home showed Islamic Quiz, Quick Play, Daily Quiz and English tab labels.
4. Quick Play with incomplete English content displayed the unavailable message;
   no Turkish question was silently selected.
5. Turkish could be selected again.

The first preview exposed remaining Turkish settings labels. Those labels were
subsequently moved to the catalog. Real CI Chromium contexts at tr-TR, en-US and
fr-FR then passed language detection, persistence, the incomplete-content guard and
390px overflow checks. Authenticated account persistence, full English quiz gameplay
and physical/native acceptance are **not** claimed. No new simulator/device app,
IPA or AAB was built.

## Auth presentation checkpoint

Guest login/registration, Google custom button copy, email verification/reset
request screens, callback/recovery form copy and known safe Auth error messages
use the shared catalog. Existing session ownership, credentials, verification,
PKCE and all Auth operations are byte-identical to the base. Language changes
do not subscribe again or re-run verification effects. Unknown provider errors
are not echoed raw in English. Native Apple/Google system UI remains SDK/OS-owned.

Local TypeScript, whole-repository lint and all **521** automated tests passed.
The category checkpoint `c770b91` also passed both GitHub workflows, including
the real three-locale category/setup browser matrix. The later Auth browser
checks use non-credential loopback configuration and abort every non-preview
request: they do not sign in, create users, send email or prove hosted Auth.
Those later browser results are pending their CI run.

## Preference presentation checkpoint

Sound controls, volume percentage formatting, theme previews, avatar names and
profile settings labels use the shared dictionary (358 total keys). Persisted
avatar IDs, theme values, audio engine/preferences and user-entered names are
unchanged. 19 targeted localization/personalization tests and TypeScript/lint passed.
The English theme/sound browser checks await the next CI; no native acceptance
is claimed.

The previous Auth browser run 46282363561 failed at a test-only assumption that
React Native Web would emit inputmode=email. Its installed TextInput source
actually emits type=email for keyboardType=email-address. The assertion was
corrected to type=email; no Auth operation was changed to satisfy it. The same
checkpoint passed all 521 automated tests and v74 isolated CI 46282363544.

## Deletion presentation checkpoint

Account settings and deletion instructions/errors are localized. The UI requires
exact SİL in Turkish or DELETE in English, with matching input length and labels.
The server command remains DELETE in both languages. After normalizing this UI
word, erase and finishLocal function bodies match the base (deletion-boundary.json).
Apple proof/revocation, password/code authentication, retries, actor checks and
local-progress preservation are unchanged. 57 relevant automated tests passed;
no hosted account was deleted or created by this work. Localized physical-device
delete/cancel/retry acceptance remains pending.

The corrected 9cd6b64 localization CI (46283054826) passed the real three-locale
browser matrix, including email field type, registration/recovery/verification
forms without submitting credentials, category/setup, sound/theme and persistence.
The English verification/theme screenshots were also visually inspected.
User-entered names and historical saved data remain in their original form.

## Profile, badge and ad-copy checkpoint

Profile labels/statistics, friend previews and all canonical badge titles and
descriptions are translated as presentation. Badge requirements, stable IDs,
eligibility and local/online reward evaluation remain unchanged. Numeric and
percentage displays follow the selected language; the original calendar and
scoring logic remain intact. 30 targeted localization/badge/profile tests passed.

Ad privacy settings and existing consent-block messages are translated only at
the view boundary. AdProvider, SDK calls, UMP/ATT, placement, frequency and consent
decisions are byte-identical to the base. The ad-copy target suite passed 21 tests.
Neither Google nor Apple system-owned forms are rewritten by this dictionary.

Deletion checkpoint 44e1f20 passed localization CI 46283641025. Later guest
profile/badge/deletion browser checks await the next CI; real signed-in social
flows and actual SDK/system localization remain unaccepted.

## Policy/notification and traceability checkpoint

The existing privacy policy has a complete English translation, while the
normalized Turkish text of all 28 original paragraphs is fingerprinted against
the base. Numeric retention limits are checked across languages. Notification
settings and known safe messages are localized at presentation only; no push
registration, permission, delivery or provider effect was changed. 32 relevant
localization/notification tests passed. Hosted email/push message localization
remains pending a separately reviewed server plan.

The 4c82e59 checkpoint passed all 525 local automated tests and v74 isolated CI 46284616600. Its extended browser test found the missed Turkish Badges heading
(run 46284616581); the heading is now translated and the current rerun is pending.
The test was not weakened to accept Turkish in the English view.

The audit now lists every batch and its IDs, plus explicit editorial flags.
No translation is promoted merely because it passed a structural test.

## Inbox presentation checkpoint

Inbox lists/details, friend-request and game-invitation cards and tabs now use
central copy. Relative dates follow the chosen language while keeping the same
thresholds and Istanbul date calendar. The 52 existing server error messages have
English equivalents; unknown server/provider payloads are not echoed raw.
Invitation reply/cancel permissions and visual metadata are tested against the
original helper across states, expiry boundaries and incoming/outgoing direction.
23 targeted localization/notification tests, TypeScript and lint passed.

Checkpoint 47fc739 passed localization workflow 46285311823 (including corrected
Badges heading, guest profile/deletion, privacy and notification-settings browser
checks) and v74 isolated workflow 46285311790. The later signed-in inbox UI has
not yet had real account/browser/device acceptance. No social request state,
notification read state, request body or provider subscription was changed.

## Remaining mandatory work

1. Complete semantic/source review of the 3,000 existing English drafts. Resolve
   flagged terminology, source qualifications and difficulty without regenerating
   accepted drafts; approve only genuinely reviewed content.
2. Complete every remaining UI/domain/error/email/notification message and dynamic
   date/number formatting. The candidate inventory still contains untranslated text.
3. Integrate approved translations into local/daily/Quick Play, result review,
   async and live render paths; freeze question language per active round without
   changing IDs, order, XP or current answer state. Preserve old bank histories.
4. Resolve live-room dataset identity, review localization and email localization
   with the plan below; obtain approval before any hosted change.
5. Real two-language game/auth/ad/history acceptance in browser, iOS and Android,
   plus differing-language opponents; no simulation may be called physical success.
6. Validate localized native display names and permission usage strings; shared JS
   is ready to expand but native language behavior has not been physically tested.
7. Final metadata/name validation and genuine English device screenshots. Store copy
   is only a draft, marked non-publishable until the feature is complete.

The requested full bilingual success criterion has **not** been achieved. Do not
merge or publish this draft as complete English support.

## Validation checkpoint

Pushed checkpoint `d13d28d6`: localization workflow [46279898509](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46279898509)
and v74 isolated SQL/HTTP/browser workflow [46279898477](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46279898477)
completed successfully. The localization artifact contains actual Chromium evidence
for three locales. The subsequent 100-draft/helper checkpoint `1412379` passed localization CI
[46281134361](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46281134361)
and v74 CI [46281134259](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46281134259).
The later category presentation changes passed TypeScript, whole-repository lint
and 25 targeted tests. The extended browser category/setup checks await their
new CI run; prior browser evidence does not prove these later UI changes.

Selected primary-source spot-checks cover 3 of the initial sample questions, not
all 480. See source-spot-checks.json. Agent comparison against the Turkish source
is distinct from independent religious expert approval.

Local full automated run: **518/518 passed**. TypeScript, whole-repository ESLint,
frozen bank integrity, 80-draft source/option checks and web export passed. The
release-completeness check correctly fails (80 draft / 0 release-approved / 3,000
required). Initial full runs exposed stale pre-localization brand expectations
(old Play description branding and draft status); the fixture assertions were
updated to the already saved listing, without changing live/store metadata.

Subsequent changes only make Turkish browser fixtures explicit about their locale,
set the web document language/title, and add the separate CI browser matrix. Its
actual GitHub outcome must be recorded separately. A green foundation test is not
a green full-English acceptance test.

The installed expo-localization source manifest declares no collected data types,
no tracking, and UserDefaults reason CA92.1. This is source inspection, not a new
IPA manifest or SDK packet capture. Neither ATT/UMP settings nor App Privacy were
changed.

Store drafts: store.en.draft.json is non-publishable until English is complete.
Name12/subtitle20/keywords80 bytes/Play short69/full1014 characters fit the checked
limits. Exact Apple name availability is unconfirmed; existing public stores have
similar or identical names. No reservation or live localized metadata write was made.
Official field references:

- https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/
- https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information
- https://support.google.com/googleplay/android-developer/answer/9859152?hl=en
  Existing name examples:
- https://apps.apple.com/us/app/islamic-quiz-game/id1414204297
- https://play.google.com/store/apps/details?id=com.mifthi.islamic.quiz

## Online and result view checkpoint

71 online view keys and 66 result/player-title keys were added (1,035 keys total).
Online lobby, invitation/status labels, result tiers, summary/actions and score-share
copy use the shared language. Server states, request IDs and score/XP calculations
remain canonical. 13 online/result callback ASTs match the preceding checkpoint
(online-result-boundaries.json). No real signed-in online acceptance is claimed.

Twenty more drafts per category bring the total to 400, 100 per original category.
Every prompt, four choices and explanation is present, with frozen source and option
identities. The two language-specific Qur'an vocabulary/rendering questions and the
named Kur'an Yolu interpretation carry editorial notes. No draft is release-approved.
Remaining question translations: 2,600. Primary-source spot checks remain the three
previously documented records; agent comparison with frozen Turkish is not a fresh
primary-source check or an independent religious review.

Localized result presentation retains exact Turkish tier copy, thresholds, invalid
count rejection, percentages, colours, confetti and artwork-tier selection. Actual
English games and question review screens remain pending; an English empty-results
browser assertion was added and awaits CI. No native acceptance or package was made.

## Quiz presentation checkpoint

38 further keys translate quiz headers, feedback, exit confirmation, score copy,
countdown labels and accessibility announcements (1,073 total keys). The existing
clock effect and its dependencies are unchanged. A separate effect updates only the
announcement translator reference; changing language does not rerun answer effects.
Five additional quiz command/completion callback ASTs match the base. Question
projections and round-language binding remain pending integration: this checkpoint
does not claim English questions appear in play. 37 targeted localization, timer,
feedback and round-completion tests passed. No native test or package was created.

Two further live TDV primary-reference checks were recorded for the Kasas/Yusuf
word-meaning questions, giving five selected primary-source checks in total.
Language/difficulty editorial flags stay open; no independent expert approval or
release approval is implied.

## Saved-game review and fifth content batch

The saved-answer review now uses a language-specific presentation adapter. It keeps
original game bank/version, option order, answer index and reference identity.
Approved English text is required; old versions and drafts yield an explicit missing
translation card rather than a Turkish fallback. Turkish review still resolves the
original historical registry. This is review integration, not full game integration.
A further 12 review keys bring the catalog to 1,085.

The fifth 20-question batch per category brings drafts to 480 (120 per category).
All 480 retain the canonical source fingerprint, source version and answer/option
identities. No release approval or independent expert approval; 2,520 remain.
Specific Turkish-rendering and word-recognition adaptations carry editorial flags.
24 localization tests passed after these batches. 40 relevant quiz/timer/feedback/
result/ad tests passed before the last content-only additions; TypeScript and whole
repository lint are checked again for the final source. Existing 400-draft commit
8256621 passed localization CI 46287292256 and isolated v74 CI 46287292243.
Physical iOS/Android and native-language acceptance have not been performed.

## Solo renderer and player safety checkpoint

The solo quiz renderer now projects approved question content using the language
bound at round creation. The binding is ephemeral presentation state: it never
changes a Session/GameRecord, question ID, answer key, persisted schema or Auth key.
Changing the preference does not rebind the active round. Missing content pauses
presentation without opening an invisible question's clock or sending a hidden
answer; leaving still requires the ordinary confirmation. The prototype local demo
remains explicitly Turkish and is not accepted as bilingual.

A five-round/50-question unit fixture projects draft English content only with the
explicit unit-only opt-in. Canonical and presented paths finish with identical
answers, records and XP; normal application calls do not opt into drafts. This is
not physical or complete English gameplay acceptance. English release stays blocked.

Player search, social profile, block/unblock/report and validation guidance gained
92 typed key pairs; four round-language labels were also added (1,181 keys total).
Report identifiers, validation rules, identity checks and transport callbacks remain
unchanged. Two duplicate error translations were aligned with the original server
message catalog after the existing parity test caught the ambiguity. The corrected
72-test localization/game/timer/safety/ad suite, TypeScript and whole-repo lint pass.
34 online, profile, safety and scoring/persistence callback ASTs match the earlier
source (online-result-boundaries.json). The start/abandon changes only bind/forget
presentation language; the question selection, persistence and finish commands stay
canonical. Signed-in safety/native acceptance remains pending.

Sixth and seventh 20-question batches per category bring the total to 640 drafts,
160 per original category. Frozen Turkish source, answer IDs, source/version hashes
and question count remain unchanged. Specific rendering/cultural-name adaptations
are flagged. Release-approved English questions: zero; 2,360 remain untranslated.
The preceding d3807d9 source passed localization CI 46288228336 (532 tests and real
three-locale Chromium) and isolated v74 acceptance 46288228291. New guest
player/blocked-screen browser checks await this checkpoint's CI.

## Ranking presentation and tenth-batch checkpoint

Rankings, privacy opt-in guidance, podium/player labels and personal score history
now use the shared language catalog. Date/number display follows the selected
language; Europe/Istanbul history dates and all canonical saved records, XP,
ranking scopes, tie-breaks and server requests stay unchanged. The leaderboard
transport and hook are added to the protected source list. Guest ranking and
personal-empty-history browser checks are included for the next CI; signed-in
ranking acceptance is not claimed.

Eighth, ninth and tenth batches add 240 drafts (880 total, 220 per original
category). All retain frozen Turkish fingerprints, option identities and answer
keys. Historical-looking question IDs are explicitly tested against their current
content. Named Turkish Qur'an renderings and cross-language terminology/difficulty
remain flagged for editorial review. Seven selected questions have primary-source
spot checks; this is not a full-bank source audit or independent expert approval.
There are 2,120 untranslated questions and zero release-approved English questions.

The 640-draft source d62f732 passed localization CI 46290281259 (real three-locale
Chromium, including guest player/safety views) and isolated v74 CI 46290281232.
The current 28-test localization/leaderboard suite, TypeScript and whole-repository
lint passed. Physical/native language acceptance,
full English rounds, hosted email templates and async/live projection remain pending.

## Shell and twelfth-batch checkpoint

The global notification banner, notification-link ownership/loading errors,
not-found page and storage/start notices now use translated view copy. The
notification title mapping preserves all eight original Turkish titles. Unknown
technical errors receive a safe English retry message; they are not echoed as
untranslated payloads. Ownership checks, notification effect dependencies,
retry timing, local writes and server commands are not changed.

Eleventh and twelfth batches bring the bank to 1,040 drafts, 260 per original
category. Every draft retains its canonical fingerprint, four original option IDs
and answer key. Distinct Fard/Wajib labels remain distinct; named meal renderings,
traditional art tools and ambiguous terminology are explicitly flagged for review.
Source comparison is agent review, not independent religious approval. English
release remains blocked: 1,960 untranslated, zero release-approved.

Local TypeScript, whole-repository lint and 33 localization/leaderboard/start-notice
tests passed. The preceding c5c8017 checkpoint passed 535 full tests and actual
three-locale Chromium (46291860771), plus isolated v74 acceptance (46291860767).
Its English personal-record screenshot was visually inspected at 390px. The next
CI also checks the English guest notification-link gate. No native or signed-in
bilingual gameplay acceptance has been performed.

## Native resources and thirteenth-batch checkpoint

A further 80 controlled drafts bring the bank to 1,120, 280 per original category.
All retain source fingerprints, original option identities and answer keys. There
are 1,880 untranslated questions; no release or independent expert approval is
inferred. Named renderings, specialist script/bookbinding terms and the distinction
between general commentary methods and overlapping approaches remain flagged.

Native tr/en resources now prepare the OS-selected app name and iOS ATT explanation,
using Expo's supported platform-specific locales configuration. Turkish default
copy, bundle/package identifiers, ad policy, Auth and SDK initialization are
unchanged. The native iOS fallback is English when no OS preference is supported;
system dialogs still follow Apple's own supported-language selection. The actual installed resolver and Android resource writer pass two
isolated integration tests. This is not an iOS build or system-prompt/device test;
see NATIVE-LOCALIZATION.md for the exact limits and official references.

The 1,040-draft checkpoint 82fff76 passed localization CI 46292849521 and isolated
v74 acceptance 46292849500. Newly added native-resource and thirteenth-batch source
checks are reported separately; previous green CI does not prove new package or
physical acceptance. Full English gameplay remains blocked.

Corrected TypeScript, whole-repository lint and all 42 targeted localization/native/
iOS-ad/brand tests passed for this source. No native compilation was performed.

## Fourteenth-batch checkpoint

There are now 1,200 English drafts (300 per original category), compared against
frozen Turkish questions, all four options and explanations. The original bank,
question versions, keys, references and game/XP schemas are unchanged. Named meal
renderings and specialist terminology retain explicit review flags; 1,800 questions
remain untranslated. Primary-source spot checks still cover only seven selected
questions; new batches do not inherit primary-source or expert approval.

Native iOS development-region fallback was corrected to English after checking
Apple QA1828. This does not force a system-owned prompt to ignore the OS preferred
supported-language list, nor does it change any ATT authorization state. The
corrected resource/ads/brand/localization tests are checked before committing.

For the final 1,200-draft source, TypeScript, whole-repository lint, 42 targeted
resource/ads/brand/localization tests and the 34-operation boundary check passed.
No Turkish sentence-marker candidates were found in a limited lexical scan; that
scan is not linguistic, religious or interface-completeness approval.

## Live chrome, exact async projection and fifteenth-batch checkpoint

The live-room view gains 118 TR/EN key pairs (1,384 total). Its transport/types/domain
rules stay byte-identical, while five live operation callback ASTs join the prior 34
preservation checks. This is an explicit view exception to the earlier whole-live-
directory freeze, not a claim that the translated screen is byte-identical.

Async question and completed-review views now use exact v74 projections and a
mounted-round language binding. English controls remain guarded while content and
integration readiness are incomplete; missing content is explicit rather than a
Turkish fallback. Live English question/history content is blocked until the room's
dataset identity is resolved. Original server bodies, actor checks, grades, saved
records and XP stay unchanged. See ONLINE-LANGUAGE-ACCEPTANCE.md for the precise
contract, timing, restoration and acceptance limits.

Fifteenth batches add 80 source-compared drafts: 1,280 total, 320 per original
category, with 1,720 left. Named renderings, Six Scripts terminology and the Hanafi
condition-versus-pillar distinction are flagged for focused review. Primary-source
spot checks remain seven selected questions; release/expert approvals remain zero.
The 51 relevant local tests, TypeScript and whole-repository lint passed. New guest
live/code browser checks await CI; no full English or physical game acceptance.

Preceding head 2aec1d3 passed all 538 automated tests and three-locale Chromium
(46294259096), plus isolated v74 SQL/HTTP/Turkish Quick Play (46294259093).

## Sixteenth content batch

At the sixteenth checkpoint, a further 80 drafts brought the count to 1,360
(340 per original category), with 1,640 remaining. All original question/option IDs, keys,
versions and source fingerprints remain unchanged. Named meal wording, muhkam
terminology, stylised motif origins and defined legal concepts are explicitly
flagged for review. The 32-test localization suite and structural audit pass;
this does not create release approval or independent religious approval.

The live/async checkpoint's full CI is tracked separately. Physical, hosted bilingual
and complete English gameplay acceptance remain false. No live Supabase data,
metadata, SDK configuration or release package was changed by this content batch.

### Verified 1,280-draft CI checkpoint

Commit `f5b503e360f0075566cf8118f418cbcf675e9c32` passed all 542 automated
tests, TypeScript, lint, real Chromium in tr-TR/en-US/fr-FR (including the live
guest invitation-code view), and isolated v74 SQL/HTTP acceptance. Runs:
[localization 46296469323](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46296469323)
and [v74 46296469341](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46296469341).
This is not hosted bilingual gameplay or physical-device acceptance. The later
1,360-draft batch passed its 32 targeted localization tests and TypeScript locally.

### Seventeenth through nineteenth controlled batches

Added 240 drafts after the 1,360 checkpoint: 60 per original category. All were
compared with the frozen Turkish prompt, original option sequence and explanation.
Specialist terminology, named-commentary renderings and qualified historical
accounts are flagged for editorial review. Technical hadith labels stay in two
prompts to avoid giving away the answer through an explanatory English label.
There are 1,600 drafts, zero release approvals and 1,400 translations still missing.

### Twentieth content batches and live projection

There are now 1,680 drafts (420 per original category), zero release approvals and
1,320 still missing. The live view now projects exact v74 prompt/options and only
server-released current/history explanations. Missing optional contentScope, older
banks, mismatched source or unapproved drafts produce explicit unavailable copy.
Existing commands, answer IDs, clocks, rewards and history records are unchanged.
The hosted contract has not changed; the prepared additive migration and inverse
are pending isolated CI. A first synthetic test failed because its deliberate
global-bank switch lacked fixture-only content approval; the fixture was corrected
inside its rolled-back local transaction. No hosted approval or flag was changed.

### Twenty-first controlled batches

Added 80 further drafts: 1,760 total (440 per original category), with 1,240 still
untranslated and zero release approvals. An eighth selected primary-source check
compares the named Mesnevi entry and related succession accounts; the question’s
identification is supported but the first-successor wording remains explicitly
flagged for chronology review. The Turkish source is unchanged. Primary spot checks
cover eight questions, not the full bank.

### Twenty-second batches and verified live-contract proof

There are 1,840 English drafts, 460 per original category, and 1,160 untranslated
questions. No draft is release-approved. The latest code checkpoint `d60eccc`
passed full localization CI (46299555976) and isolated v74/live-scope acceptance
(46299555988), including forward/replay/rollback and source-drift rejection.
Later content-only batches pass the structural audit and targeted localization
tests separately. No hosted migration, new native package or physical acceptance.

### Twenty-third controlled batches

There are now 1,920 English drafts (480 per original category), with 1,080
untranslated. Qualifications about evidence-based legal methods, intention versus
visibility, narration counts, historical attribution and conditional statements
remain explicit. These are source-compared drafts, not release approvals.

### Twenty-fourth controlled batches

The catalog now contains 2,000 English drafts (500 per original category), with
1,000 untranslated. No question, option identity, canonical answer key, Turkish
source, source reference, XP or history record is regenerated. Legal-capacity
categories, contractual guarantees, narration attribution versus authenticity
and historical chronology remain distinct and editorially flagged as needed.
These structural/source comparisons are not independent expert or release approval.

### Twenty-fifth controlled batches

The catalog contains 2,080 drafts (520 per original category), with 920 still
untranslated. Isnad continuity, attribution and authenticity are kept separate;
specialized hadith terminology and historical attribution uncertainty carry
editorial notes. No runtime draft opt-in or release approval is introduced.

### Twenty-sixth controlled batches

The catalog contains 2,160 English drafts (540 per original category), with 840
untranslated. The original category totals are Quran 825, Prophets 605, History
776 and General 794; later batches will stop individually at these frozen totals.
Ritual versus physical purity, hadith acquisition/authorization methods, conditional
metaphors and circumstance-specific reports retain their source qualifications.

### Twenty-seventh batches and terminology regression

There are 2,240 drafts (560 per original category), with 760 untranslated. Two
additional TDV spot checks distinguish Wadi’ah (safekeeping) from Waḍi’ah (sale
below cost); a targeted regression preserves their distinct labels and original
option IDs. Ten selected questions now have primary-source spot checks. This is
not full-bank expert approval. Font/VoiceOver acceptance remains pending.

### Twenty-eighth through thirty-first controlled batches

There are 2,525 source-compared English drafts: Quran 640, Prophets 605 (all),
History 640 and General 640. There are 475 questions still untranslated. All drafts
remain unapproved for release and no independent expert approval is claimed.
Verse paraphrases retain their source scope; exceptions about medical guarantees,
religious schools, attributed reports and protecting victims remain explicit.
Specialist art terminology is retained where defining only the correct option
would reveal its answer.

A targeted exporter test initially failed at 2,400 drafts because it assumed
every category always had 20 untranslated questions. Prophets correctly had
only five remaining. The assertion now compares exact remaining canonical IDs
and accepts partial or exhausted categories; no source or exporter behaviour
was changed. TypeScript and repository lint passed at the 2,400 checkpoint.
Localization CI at commit 3532333 passed 544 tests, locale-browser checks and
isolated v74/live-contract SQL checks (46302212202 / 46302212152). These results
do not certify full English gameplay, native prompts or religious accuracy.

### Full 3,000-draft content checkpoint

All 3,000 frozen v74 question IDs now have an English prompt, four options and
explanation: Quran 825, Prophets 605, History 776, General 794. The exporter
stops each category at its original total, including five-, fourteen- and
sixteen-question final batches. No question or Turkish source was regenerated.
Source fingerprints, canonical keys and original option order are checked for
the full bank. All remain draft; release-approved and independently expert-approved
counts are zero. Eleven selected questions have additional primary-source checks.

Do not enable the English release gate merely because draft coverage reached
100%. Pending work includes editorial approval of flagged content, remaining
presentation, hosted email templates and signed-in bilingual/native acceptance.
The 2,525 checkpoint ff41794 passed 545 automated tests and real Chromium
tr-TR/en-US/fr-FR guest/persistence fixtures (46303873120), plus isolated
v74/live-contract acceptance (46303873144). New content is audited separately.

### Demo presentation completion

The local prototype duel now uses the shared dictionary for its lobby, roles,
results and review controls. The quiz renderer binds its demo language per
mounted session instead of forcing Turkish. English demo questions and review
use the same exact-bank adapter as solo play; unapproved/old-bank content shows
an explicit unavailable message. No default draft opt-in, new game state,
persistence key, grading, timers or ad trigger is added. Raw provider errors
use the existing safe English failure message.

One spoken live answer acknowledgement accepts optional view-supplied copy
through a ref; the original Turkish default, requests, stored errors and
subscriptions remain canonical. This file is a narrow documented exception
to byte protection and its inverse diff is checked separately. Native
screen-reader acceptance and hosted signed-in gameplay are still pending.

The banner's live/test caption also uses shared TR/EN keys. An inverse source
comparison confirms the SDK, width handling, loading/error state and callbacks
are unchanged; no advertising policy, frequency, UMP or ATT decision changes.
Demo interaction callbacks (16) and the existing operation callbacks (39)
remain equivalent. Targeted localization/demo/ads tests: 58 passed. The first
new demo fixture mistakenly asserted object identity for registry projections;
its corrected assertion compares immutable content, and the two-player 20-answer
fixture now verifies 1,000/900-point canonical results with draft presentation.
This is an automated fixture, not native or physical game acceptance.

### Latest verified code checkpoint

Commit `3a5ffcf` passed TypeScript, whole-repository lint, all 546 automated
tests and real Chromium tr-TR/en-US/fr-FR checks, now including the English
prototype demo entry and 390px horizontal-overflow guard:
[localization CI](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46306355821).
[Isolated v74/live acceptance](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/46306355834)
also passed 40 server tests. A separate normalized text audit found zero duplicate
English prompts and zero within-question option collisions across 3,000 drafts.
These are structural/presentation checks, not full semantic or physical acceptance.
There are 195 editorial notes and zero release approvals; the English release
check correctly exits with ENGLISH_RELEASE_BLOCKED.

## 2026-11-30 editorial, email and notification checkpoint

All 195 previously noted English records received a second bilingual comparison;
four targeted English corrections retain original source fingerprints and answer
identities. The content-hashed review ledger rejects stale comparisons. Forty-two
terminology/font/VoiceOver/learner checks remain in native acceptance; none of the
3,000 drafts is marked release-approved or independently expert-approved. Sixteen
selected questions have additional primary-source spot checks.

Email language routing and exact conditional subject/body/redirect artifacts are now
implemented locally without metadata writes. Five real isolated Supabase Auth/SMTP
cases pass signup/resend, PKCE confirmation, recovery and password login; foreign
verifiers and consumed/expired links fail safely. Prepared per-device push language
uses the existing verified actor/session registration; the old client default and
preference refresh remain compatible. Twenty-two SQL language/security checks and
all 23 existing push checks before/after pass. No hosted deployment occurred.

TypeScript, whole-repository lint and 554 automated tests passed at this local
checkpoint. Real native/device acceptance, hosted template and migration approval,
full English content release approval and store packages remain outstanding.
The concrete next backend scope is [EMAIL-PUSH-ROLLOUT.md](EMAIL-PUSH-ROLLOUT.md);
no live mutation is authorized or performed by this preparation.

## Content review versus publication acceptance

The agent source/meaning review now accepts the English presentation of all 3,000
questions, with a content-hashed per-question ledger in `content-review.json`. This
is the drafting source comparison plus the second 195-note review, not independent
expert authentication. `contentApproved` does not mean mobile/store acceptance.
All per-question `releaseApproved` values and all full integration/device readiness
flags remain false. The separate full release check must still fail.

The renderer now accepts content-reviewed rows by default, allowing genuine English
QA rounds without a draft bypass. Missing, unreviewed, wrong-version, wrong-bank or
identity-drifted content still fails explicitly. English game-entry eligibility uses
complete reviewed content; the preview banner and publication gate continue to use
full release readiness. The current Chromium fixture is extended to complete five
English rounds in one en-US context and one each after tr-TR/fr-FR language selection;
those newly added browser checks are pending and are not physical acceptance.

CI for email/push commit `326db9b` passed: localization/browser run 46364274702 and
isolated v74/push/Auth run 46364274700. The next content-reviewed gameplay fixture
is a separate checkpoint and is not covered by those earlier browser results.

## Native observation: singular day copy

The Android English profile showed “1 days”. Only the rendered streak copy was
corrected to choose “1 day” at one and the existing plural otherwise (TR remains
“gün”). Streak calculation, XP and persistence are unchanged. Existing localization
and profile tests, TypeScript, targeted lint and the full translation/boundary
audit passed. Native device evidence above is for runtime 3a02946 before this
small text fix; no new native QA or production package was created for it.

## Gap closure — hosted email, local games and focused terminology

Email templates and local game presentation readiness are now true, based on the
actual hosted TR/EN confirmation/recovery, user-operated password login, native
iPhone observations, emulator gameplay/offline and browser checks. Whole-interface,
online and final cross-platform readiness stay false pending remaining evidence.

All 42 specialist records were reread against their frozen Turkish prompt, choices,
key and explanation. Thirty-nine original concerns were terminology/recognition or
cross-language difficulty, now assessed with canonical levels retained and no
empirical equal-difficulty learner study claimed. Three explicit font/pronunciation
cases remain pending. No question text, original reference or key was changed.
The bundled Manrope lacks U+1E0D/U+1E6D; macOS CoreText resolves all 42 strings
through fallback, and all six iOS 27 shipped Helvetica faces contain those glyphs.
That is font evidence, not physical iPhone/VoiceOver proof. An Android runtime font
probe was killed (137), not accepted; it did not change app/user data. See
TERMINOLOGY-FONT-EVIDENCE.json and the detailed editorial ledger.

AnlaTimerAuth34 lost network resolution after its offline exercise. A cold restart
of the same AVD with explicit DNS restored acknowledged sign-out, without wipe,
uninstall or Auth code changes. The EN owned test login is prepared for owner
password input; the TR owned phone test profile is prepared. Online gameplay has
not yet been accepted. General push remains OFF; no new actors or live settings
were added.

## Shipping scope and remaining acceptance

General OS push remains OFF exactly as in the current release. Localization does
not authorize enabling it or adding actors to its allow-list. The isolated
bilingual push source/SQL checks passed, while genuine OS delivery is explicitly
NOT accepted. It is a conditional, disabled feature and is not being silently
activated merely to complete a release checklist. In-app invitations/notifications
and enabled bilingual online gameplay still need genuine acceptance. Store draft
copy already states that general push is not available to all players.

The privacy screen now adds only an explicit TR/EN language-preference disclosure
and dates that addition to 30 November. Existing policy paragraphs/retention rules
remain byte-identical; the original fingerprint snapshot is retained, with a
specific date-only test exception. No live policy, store declaration or advertising
configuration has been changed. Publishing the web policy still requires the
separate main/Vercel scope approval after its concrete preview is ready.

## Interface inventory closure

The refreshed AST inventory has no direct Turkish JSX text candidates. The 84
deduplicated Turkish presentation-property candidates are retained domain sources,
stable-ID descriptors or feedback state rendered through the existing localized
adapters; the per-file triage and limits are in UI-COMPLETENESS-20261130.json.
Combined with 1,457 paired keys, adapter coverage, real Chromium and native
observations, interface wiring is marked complete. This does not claim provider
consent forms, specialist spoken forms, enabled online gameplay or final shipping
acceptance passed. Online/cross-platform gates remain false.

## CI infrastructure diagnostic

At 26c854b, isolated SQL/source checks passed but run 46431541224 stopped at
“captured SMTP startup”, before Auth or any email scenario began. Docker stderr
was deliberately withheld by the fixture. A narrow diagnostic now prints only
that credential-free SMTP-container startup error (registry URLs redacted); no
Auth environment, password, token or action URL is logged. This is not treated
as a passing email fixture or as evidence that the genuinely accepted hosted
mail paths failed. Fresh CI must establish the result.

## Two-account native acceptance preparation

The owned TR iPhone test profile now has its expected username and can enter the
room lobby (owner-reported; server profile/access checks agree). The Android EN
password login is not yet accepted. During repeated field preparation the email
was inadvertently appended to existing text; inspecting only accessibility labels
had hidden that malformed value. The field was then selected/cleared, checked for
exact equality before submission, and a normal reset request for the single owned
EN account was acknowledged both by the app and a restricted server timestamp
check. The owner operates the latest email link and new password on that emulator;
no password or action link is read or retained. Earlier bad-form attempts are not
proof that the user's password was wrong. No Auth/RLS/provider change is needed.

Three 390-point CoreText PNGs of the pending specialist strings were inspected:
all text and dot-below forms render without missing-glyph boxes. This remains
macOS rendering/font coverage, not iPhone VoiceOver acceptance.

The SMTP startup failure did not recur in run 46433998972 at 9030681: all
isolated SQL/security and bilingual real Auth/captured-SMTP/PKCE scenarios
passed. The first failure's exact infrastructure cause remains unknown because
its stderr was withheld. No live Auth/app fix or security relaxation was used.

## Independent live pace requested on 1 December

The synchronized two-device game is not marked accepted: the owner requested
immediate per-player progression after observing the shared wait. New rooms in
the opt-in protocol now advance only the answering player, retain a 20-second
upper bound per question and withhold scores/keys/reviews until all players finish.
The legacy room/Alpha contract is preserved. See INDEPENDENT-LIVE-ROLLOUT.md for
exact staged migration/Edge hashes, disabled-by-default activation, passing SQL
and rollback evidence, and the separate hosted approval boundary. 555 automated
tests, TypeScript and lint pass. No current phone package or hosted room protocol
has been updated; fresh physical acceptance remains pending.

For the earlier shared-clock attempt, the Android participant was the operator
account under the owner's one-game-only permission, not the EN alias. The owner
kept the TR test account on iPhone. No completed bilingual result/score comparison
is claimed from that interrupted attempt, and no extra operator game is authorized
by its earlier narrow permission.

### Approved independent-room rollout applied

After both 5724807 CI workflows passed, the owner's separate exact-plan approval
was applied to Frankfurt: migration 20261201073553, online-duel version 26 ACTIVE
and independent_enabled=true. The three expected function hashes match; table
RLS, original owner/ACL/search_path, historical live records and existing config/
async state match the read-only preflight. Anonymous POST remains denied with
401 SIGN_IN_REQUIRED. Security advisor names/count remain the same as before
(five pre-existing notices); no claim that unrelated notices were remediated.
No opt-in room, account write, extra operator game or phone installation was
performed. See independent-live-application.json. Fresh exact-source native
acceptance is still required before shipping.

### Independent native candidates prepared without recompilation

The runtime 5724807 JS was bundled separately for iOS/Android test-ad QA. Native
configuration is unchanged; iPhone's 231 compared files and Android's compiled
entries/resources are retained exactly. Candidates are staged, not signed or
installed. No IPA/AAB was made. The next exact-source local signing/update scope
and the distinct one-additional-operator-game scope are reviewable in
INDEPENDENT-LIVE-NATIVE-QA-PLAN.md; neither is covered by the backend approval.


### Independent native acceptance completed for one controlled live game

After the owner's exact package/update and one-additional-operator-game approvals,
iPhone QA 0.1.3 (20) and the test-only emulator QA were signed with their existing
identities and installed in place, without native recompilation or data reset.
The owner confirmed retained progress/session and early-answer progression. A
server snapshot caught the TR phone finished/waiting while the EN emulator was
still answering, with both histories empty and rewards/keys withheld. After both
finished, the owner and emulator independently showed 200–0; TR and EN reviews
opened in their respective languages. Canonical grading, prior ledger/reward
hashes, XP delta and idempotent same-room resume were verified. No new game remains
in the operator's narrow acceptance budget.

Limits remain explicit: the phone answered all ten questions, so its requested
last-question timeout was not observed. Android UI-dump failures limited recorded
screens to questions 1, 2, 4, 5 and 7; four answers were submitted, six naturally
expired/unanswered, including the last. The emulator reached the native result,
but ten captured screens/answers or a physically observed final timeout are not
claimed. This closes the changed live-flow evidence, not every other online mode,
VoiceOver/term case or store-publication requirement. See
INDEPENDENT-NATIVE-ACCEPTANCE-20261201.json.


### Current-main reconciliation and remaining provider checks

The current main 61868e3 was integrated INTO this feature branch, never the reverse.
Its only conflict was the old-brand privacy component versus the translated
component. All 26 legal/data paragraphs match the published main text exactly;
the two intentional differences are current approved branding/legacy attribution
and the date for the added language disclosure. Keeping the translated component
therefore preserves the published policy. Main's previously approved three Ubuntu
24.04 pins were also restored in the feature branch. The merge changes no runtime,
SDK, question bank, native configuration or installed QA bundle; a new merge-tree
preflight is clean. Main/Vercel production remain unchanged.

The owner confirmed dotted-letter rendering of the exact temporary specialist
string in the iPhone's existing profile draft field. This is a native visual glyph
observation; VoiceOver and exact quiz-card layout were not reported. The browser
still reports local use disabled, so current private store forms and published
UMP language/default cannot be read directly. The owner sees Turkish plus one
other message language; its identity/default and iOS scope are not yet verified.


## Combined premium release candidate — 1 December

The owner's combined-release instruction adds the complete local premium branch
`2a96a9b` to PR #36. The merge is conflict-free and retains all seven premium
commits. Its 39 changed files are presentation/assets; the accepted bilingual
room, Auth, ad lifecycle, content, storage, domain and server trees remain
byte-identical. The theme preview now reuses the same brand mark and localized
safe display name instead of its old illustrated home and untranslated default.
The browser fixture follows the updated English radio label.

Existing targeted behavior checks (83), profile guards (8), two new production
profile guards, TypeScript and lint pass. Three actual local browser language
cases completed seven rounds / 70 persisted answers. A separate TR/EN, light/dark
320px matrix checked 20 home/profile/settings/theme/live-guest views without
horizontal overflow; screenshots were inspected. These are automated browser
checks, not fresh physical premium-UI or advertising acceptance. No owner game
tests were repeated, no new account was used, and no real ad traffic was generated.

The browser is now accessible. Read-only Apple checks show published 0.1.2 (18),
latest visible complete upload 18 and manual release selected. Play shows
published 0.1.2 (7), untouched Alpha (6), managed publishing enabled and no required
app-content declarations pending. Published App Privacy has 17 data types and
Data Safety has 12; existing Other Data Types/Other Actions functionality purposes
cover the new language hint. Existing SDK advertising/tracking disclosures stay.
The published iOS UMP message now has English default, Turkish additional and
Do not consent enabled. No provider or privacy form was saved by this inspection.

The prepared profiles resolve 0.1.3 with real platform-specific AdMob IDs. The new
`ios-production` profile inherits registered identity, Apple Auth and Release
configuration from the existing store profile and enters its full approval/public
client gates; narrow beta-only approval cannot authorize it. Existing iOS QA,
TestFlight, Android QA and Alpha test-ad profiles remain unchanged. Production
approval gates are still closed; no IPA/AAB, upload or review has occurred.
Proposed unused numbers are Apple 21 and Android 8, not store reservations.
See COMBINED-RELEASE-READINESS-20261201.json for source hashes, coverage limits
and remaining package/metadata/publication work.


### Store draft preparation and hosting contract correction

Both GitHub workflows for 85da1e0 passed: localization 46622402423 and isolated
server/Auth 46622403442. The Vercel Preview nevertheless failed at its additional
hosting step, with `Expected five Manrope fonts and Feather icons`: premium
intentionally removed the fifth (800) loaded font. The helper now verifies the
exact four loaded Manrope weights plus Feather, and the existing offline CI
export exercises the same hosting asset preparation. Production hosting export
and credential-free assets-only preparation passed locally; actual new Vercel
deployment remains pending. No app/native/Auth/ad behavior changed for this fix.

App Store 0.1.3 was created as Prepare for Submission. Turkish release notes use
the owner's exact new text; the old description's Turkish-only/old-name wording
was minimally corrected. English (U.S.) description, keywords, release notes and
subtitle were saved, retaining the store name İslami Quiz. Manual release is
selected; no build is attached or submitted. Play's English (U.S.) text is saved
as a draft, with Turkish text/current assets retained and no submission. Genuine
combined native screenshots still need preparation; the current computer-use
allow-list does not expose Simulator, and only a narrow explicit alternative
control request is pending. Prior physical functional acceptance is not repeated.
