# Premium UI + separate children's learning area — review draft

Base: `main` / `84fbe5b`. Branch: `feat/premium-kids-20261206`.
Target audience for the separate section: **7–12**, selected by the owner.

**This is not a completed 4,000-question release.** There are 650 newly authored bilingual child candidates, 650 source/translation/language-compared records, and 0 pending records. The other 350 requested child questions have not been authored. The PR must remain draft. No independent religious expert or educator approval is claimed.

## Interface

Home, category selection, profile/statistics, settings, quiz, results, friend-room entry, rankings and badges share the updated emerald/gold system. Secondary accents distinguish daily, social and topic cards. Adult categories use original restrained vector ornaments and outline icons instead of the existing jewel illustrations. The app icon/logo is unchanged. The child area has its own warm cream/leaf surfaces.

Typography uses the existing **Manrope 400/500/600/700**, with no new font or native dependency. Roles: page 26/34, hero 28/36, question 21/30, section 18/24, card/button 16/24, body 15/22, secondary 13/20, label 12/18, navigation 11/14. Adult content width is capped at 760; 4-point spacing, 16-point page gutters and 44-point minimum controls remain. Narrow/large-text home hero and child topic grids stack; profile names may wrap; numeric values remain tabular. Native Dynamic Type acceptance is still pending.

[Home](screenshots/home-en.jpg) · [Categories](screenshots/categories-tr.jpg) · [Profile](screenshots/profile-en.jpg) · [Settings](screenshots/settings-en.jpg) · [Rankings](screenshots/ranking-en.jpg) · [Badges](screenshots/badges-en.jpg) · [Friends](screenshots/friends-tr.jpg) · [Children](screenshots/children-tr.jpg) · [Quiz](screenshots/quiz-en.jpg) · [Results](screenshots/result-tr.jpg)

## Content: current counts, not a claim of completion

| Topic                   |   Planned | Authored TR + EN | Source / meaning / language compared |
| ----------------------- | --------: | ---------------: | -----------------------------------: |
| Faith                   |       100 |               65 |                                   65 |
| Salah                   |       100 |               65 |                                   65 |
| Cleanliness / Wudu      |       100 |               65 |                                   65 |
| Fasting / Ramadan       |       100 |               65 |                                   65 |
| Worship / Hajj / giving |       100 |               65 |                                   65 |
| Prophet Muhammad's life |       100 |               65 |                                   65 |
| Prophets                |       100 |               65 |                                   65 |
| Good character          |       100 |               65 |                                   65 |
| Qur'an                  |       100 |               65 |                                   65 |
| Everyday kindness       |       100 |               65 |                                   65 |
| **Total**               | **1,000** |          **650** |                              **650** |

`CONTENT-REVIEW.json` records each actual comparison. Every candidate contains a passage locator, a Turkish stem/four options/explanation and English counterparts. `kids-0001` etc. and one canonical `o1..o4` list are shared by both languages. Answer identity drift, duplicate stems, incomplete language data or references fail the audit. URL presence alone is not source verification. Failed/inaccessible source reads were not treated as verification.

Only a record whose three review fields passed enters the learning pool. Topics with fewer than ten eligible questions cannot start a topic round. Pending material is never substituted into the pool. `children:release-check` deliberately fails while the requested 1,000 reviewed records are incomplete. Small factual paraphrases are original; modern translation text is not copied. See [terminology](TERMINOLOGY.md).

## Isolation and retained behaviour

The child shell currently remains outside ad, account, social, push, achievement and duel providers. It contains no sign-in, external link, banner, interstitial or advertising calls. The owner now requests child advertising, superseding ad-free as the product target; **it has not been enabled**. TR/EN copy no longer promises an ad-free final product. The SDK/startup and mixed-audience policy requirements are recorded in the [child-advertising plan](CHILD-ADVERTISING-PLAN.md). No countdown or competitive leaderboard is added to this learning area. Adult timed games retain their 20-second clock.

Child history uses a new device-only key. It does not write adult games, XP, solved IDs or online records. History validation refuses unknown/corrupt formats instead of replacing them. Completion is saved before the success view; failed writes expose retry. Entering/leaving the section does not sign out or erase the stored adult session. The section lock survives relaunch; a local adult-return challenge protects the exit. This challenge is **not** proof of age or regulatory parental consent.

Ad/Auth/SDK internals, 3,000-question snapshots and English catalogue, scoring/storage, live-room protocol, native modules, logo, bundle/package IDs and native production configuration are unchanged. Existing Auth-provider cleanup already stops auto-refresh; existing ad cleanup retires the interstitial/listeners. No Supabase setting, data, RLS or migration was changed. See the limits in [policy review](CHILD-POLICY.md): native in-flight traffic has not been audited and whole-app age handling is a release blocker.

## Validation and remaining gates

- TypeScript and ESLint: recorded in `VALIDATION.json` after the final source check.
- 65 regression tests plus a final 9-test view/content check (66 unique tests): child data/round/history/gates, adult bank fingerprint, profile/contrast/clock, ad order/cadence and localization regressions. No new authentication accounts or backend fixtures.
- Canonical bank check: frozen v71/v72/v73 + active v74 match their original files; 3,000 adult entries retained.
- Actual browser: five child rounds / 50 questions (two TR, three EN), persistence after reload, adult XP unchanged; one adult ten-question smoke round saved score 300 / 30 XP. See acceptance JSONs. These are not physical-device tests.
- Responsive web at 320/390/768; light and dark examples. Native large-text, screen-reader and iOS/Android device acceptance remain pending.
- Expo iOS/Android/web JavaScript export checks are **not** Xcode/Gradle compilation or real-device SDK acceptance. No IPA/AAB or store upload.

Remaining: author the other 350 questions; complete full-bank source/answer/distractor/age/translation review; resolve the conflict between mixed-audience advertising rules and the owner's no-age-selection preference, plus whole-app SDK/identifier treatment; implement child advertising only after these requirements are verified; perform native acceptance using test ads. Only then prepare a reviewed production candidate. Main, the live site, stores, Android Alpha and live Supabase remain unchanged.

CI environment note: the first category job stopped before running the UI test because `ubuntu-latest` resolved to 26.04, unsupported by the workflow's pinned Playwright 1.56.1. The four remaining browser workflows are pinned to Ubuntu 24.04, matching the already-pinned localization/content/settings/audio jobs. No SDK upgrade, permission change, test removal or live-system operation is involved. First failure: [job log](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/47664894664/job/146130513214). CI status must be read separately from local acceptance.

CI follow-up: existing browser harnesses still expected 1,500 questions / v73, old settings row names and five empty-profile statistics, although main already uses 3,000 / v74 and hides unavailable statistics. The assertions now follow the current accessible labels and active-bank count; authentication, history, score and answer checks remain. The XP browser test exposed a real web accessibility gap: the profile progress bar now supplies explicit ARIA min/max/current/text values alongside the existing native accessibilityValue.

Follow-up: the Home hero detail contains no question count in either language. Earlier screenshots are retained as layout evidence and predate this copy edit. The remaining 62 candidates in batch 001 were compared, with several child/English phrases clarified and chronology/context sources added. Full-text comparison hashes now fail the ordinary check if wording, option identity or references change without renewed review. This remains an agent review, not expert certification or a completed 1,000-question bank. Browser re-capture was unavailable because local browser access was disabled.

Batch 002 adds 50 separately authored TR/EN records (five per topic). Primary passages were read before the source/translation/reading-level comparison; the ledger records each fact and exact content hash. Named Islamic concepts use the shared terminology. No copied long modern translation passages, new adult questions, changes to existing IDs or adult rewards are involved. At that checkpoint the total was 150/1,000; the table above includes the later reviewed batches. This is still not a finished content release.

The child result footer now formats human-readable TR/EN source labels separately from editorial metadata. Verse/hadith numbers and tafsir attribution remain visible, while read-access/comparison notes remain in the review ledger. A targeted test covers all current source labels in both languages.

Batches 003 and 004 add another 100 separately authored TR/EN questions, ten per topic. Each source/translation/reading-level comparison is recorded with an exact fingerprint. The review clarified the Fatiha opening wording, replaced a school-dependent fasting-validity candidate, corrected a source URL that led to a journal rather than the mihrab article, and removed an ambiguous positive distractor. The previous 150 records remain byte-for-byte unchanged. At that checkpoint the total was **250/1,000**, with **0 independent expert approvals**.

New Tirmidhi, Abu Dawud and TDV article attributions are localized independently of editorial notes, keeping hadith/verse identifiers visible. TypeScript, changed-source ESLint, the 250-record audit and seven focused child integrity/round/history/attribution tests passed. No new native build, physical-device acceptance, live backend, ad request or store action was performed for these content batches. Before these additions, all ten GitHub workflow runs passed for `f48441c`; this is a source-specific result, not a claim that checks for a later head already passed.

Batches 005–007 add 150 separately authored bilingual questions (15 per topic), bringing the bank at that checkpoint to **400/1,000**. At that checkpoint the source/meaning/TR–EN/reading-level ledger contained 400 exact fingerprints and **0 independent expert approvals**. Definitions are scoped: Sunnah as the Prophet’s example is distinguished from its legal recommended-act meaning; ordinary four-rakah prayers exclude travel-shortening cases. General hygiene guidance is attributed to CDC/UNICEF and is not presented as a ritual-validity rule. Modern privacy/resource-use scenarios are identified as applications of principles rather than literal verse claims.

Review changes before admission: removed a stem that revealed its own answer; replaced a repeated prayer-time fact; clarified a double-negative seating question; used the actual TDV Hijrah article after a Muhajir URL proved to be only a cross-reference. Inaccessible proposed source pages were replaced with readable references or different questions. Short explanations are original paraphrases. No long modern translation passage is copied. The previous 250 records and adult v74 bytes remain unchanged.

Validation for these additions: TypeScript, changed-source ESLint, the 400-record audit, seven focused tests and git diff whitespace checks passed. The release gate still rejects the incomplete 1,000-question target. No new browser/native/physical-device acceptance was performed. Before these additions, all ten GitHub workflows passed for `f2ef9de`; this does not certify a later commit. New CDC/UNICEF and encyclopedia source labels are localized for both languages. Child advertising remains disabled pending the documented policy/SDK gates; no age-selection UI, adult ad change, SDK upgrade, native build, store operation or live data write was made.

Batches 008–009 add 100 separately authored bilingual questions, ten per topic. At that checkpoint the total was **500/1,000**, with **50 per topic** and **0 independent expert or educator approvals**. All previous 400 question files remain byte-for-byte unchanged; their editorial entries also remain unchanged. Each new record has a passage-specific source note, TR/EN/answer/reading-level comparison and content fingerprint. Source labels remain localized separately from editorial notes.

Review corrections: paired Al-Awwal/Al-Akhir to avoid a created-time interpretation; read the actual prayer-specific Jamaah and combined Istinja entries after finding cross-reference pages; corrected the mosque and broth hadith numbers; clarified that Sa'i means seven one-way lengths, not seven round trips. Replaced a Turkish giveaway stem and a secret-keeping candidate. New scenarios explicitly distinguish direct source statements from modern applications; unsafe gift acceptance, physical confrontation, concealing harm and forced child fasting are not taught. Personal hygiene guidance is attributed to ADA/FDA and is not a ritual-validity ruling. A worn toothbrush is described using observable wear rather than testing an inflexible medical replacement interval.

For these additions, TypeScript, changed-source ESLint, the 500-record integrity/review audit, seven focused tests and whitespace checks passed. The release gate deliberately exits 1 because the other 500 requested questions are not authored. Simulated five-round TR/EN acceptance and storage integrity are covered by the existing tests; no new real-device, native build, SDK network, browser or store acceptance is claimed. All ten GitHub workflows passed for the preceding `dc87e55`; checks of a later head are a separate result. The child-advertising and native-acceptance blockers remain. No app SDK/runtime policy, adult content, production configuration, live backend, main or store record was changed.

Batches 010–012 add **150 separately authored bilingual questions**, 15 per topic. The current total is **650/1,000**, with **65 per topic**, 350 not yet authored and **0 independent religious expert or educator approvals**. Every new record has a passage-specific comparison note and exact content fingerprint. The prior 500 records and their editorial entries remain unchanged; the adult v74 fingerprint is unchanged.

Review corrections before admission: replaced repeated knowledge facts and a giveaway translation stem; corrected cross-reference and guessed source URLs; used the actual ring-finger detail rather than an unsupported material claim. Fatiha's seven verses are stated without selecting a disputed Basmalah-numbering rule. Nuh's 950 years are time among his people, not a claimed total lifespan. Calendar examples use lunar dates. Health guidance is distinguished from ritual-validity rules, and chemical/fire safety is adult-handled. Optional fasting is not a duty for children. Short explanations are original paraphrases; disputed details, fear-provoking narrative and medical outcome promises are excluded.

Source attribution now covers every current encyclopedia/health/geography reference in both languages, and accepts both editorial spellings of the Tirmidhi book prefix while retaining the hadith number. TypeScript, changed-source ESLint, the 650-record integrity/review audit and all seven focused tests passed. The release check deliberately exits 1 because the full 1,000-question target is incomplete. These tests include five ten-question rounds per language in memory, not new physical-device acceptance. No new browser/native build, ad request, store submission, live backend, main merge or adult runtime change was performed.

All ten GitHub workflow runs passed for the preceding `06d96d4`. This records that source only; checks on the next pushed head must be read separately.
