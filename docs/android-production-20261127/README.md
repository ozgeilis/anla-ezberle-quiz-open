# Android first Production candidate — 2026-11-27

Base: integration/ios011-native-source-20261126 at b172111ef16071c3d7bead97e3ce2372bb8cf692. Current main is 61868e3e7afbb4ff50e9d1157cabdd3614c90ada after separately approved CI #35 and privacy #34 merges; this Android branch has not been merged. Work is isolated on release/android-production-20261127; no main merge or Play Production upload is authorized by this preparation.

## Current checkpoint

**Latest read-only follow-up: Play now explicitly says “Değişiklikleriniz şu anda inceleniyor.” The fast-check progress panel is no longer shown. Production 0.1.2 (7) and the same store/Data Safety/availability changes remain under review. Google approval has not been granted. Managed publishing remains enabled; no public release or other mutation was performed.**

Earlier submission checkpoints below retain their original observed state.

**2026-11-29 submission checkpoint: The owner explicitly approved uploading this exact AAB and submitting the nine saved Production changes. Google Play processed and accepted 7 (0.1.2), target API36, with mapping/native debug symbols attached. The release was saved and the final nine-change submission confirmation was completed. Play now lists them under “İncelenmekte olan değişiklikler”. Fast checks are still running (last observed 17%, at most 12 minutes remaining); the page says they must pass before the changes are forwarded for review. Human review start and Google approval are not confirmed. Managed publishing remains enabled. No public release, Alpha change, iOS change or live backend mutation was performed. Public release still requires separate owner approval. See PLAY-PRODUCTION-SUBMISSION-20261129.json.**

The following build checkpoint predates the owner's final upload/review approval.

**2026-11-29 latest: The single Production AAB finished and passed artifact verification: 0.1.2 / versionCode 7, source e0fa1469be621117454c2d23d65f58738b54256d. The upload signature, target API36, all 3,000 v74 IDs, actual production public client configuration and real Android AdMob units were verified inside the artifact. All 52 ELF64 libraries have 16 KiB load alignment and the bundle specifies PAGE_ALIGNMENT_16K. The one-build gate is closed again. Play name/icon/feature graphic/four genuine screenshots, Data Safety and private reviewer access are saved. Production targets 178 regions; Alpha remains separately nine. Managed publishing is enabled. No Play upload or review submission has occurred; both require final owner approval.**

Expo Doctor passed 19/20 checks; the remaining check reports 19 packages behind current recommended versions. Package.json and pnpm-lock.yaml are unchanged from the accepted QA source. The actual cloud build succeeded; no SDK was upgraded and no warning was suppressed. This is recorded as a dependency-maintenance risk, not a clean Doctor result.

The AAB is 87,495,753 bytes (about 83.44 MiB); that is not the user’s Play download size. SHA256: `e32d3ee427a6f7b77a915af9bd84cf90da90abc3d694ad07a8a0d57ebe77e60e`. See PRODUCTION-AAB-VERIFICATION.json and PRODUCTION-AAB-BUILD.json.

Remaining limits: no physical Android device or Play-delivered install acceptance; EEA UMP rejection was not exercised. Existing Google-account login passed on the emulator; the Google Cloud audience is currently External / In production, verified read-only. AdMob still requires public Play association and app review and may restrict ad serving. The Play trader declaration is an owner-only legal step and was not accepted by the agent.

Earlier checkpoints below retain the original QA and policy preparation evidence.

**2026-11-28 latest: owner explicitly authorized ADB emulator screenshot/tap automation. Five complete rounds / 50 questions passed in the same app process, each displaying a Google test interstitial before Results. Cold offline gameplay/result, Google browser PKCE login, retained session after restart, local sign-out, name/icon and cumulative progress passed. Disposable email registration, native verification return, password login, session persistence and owner-completed account deletion passed; a read-only hosted query found zero remaining users for that disposable email. No Production AAB or Play upload/review has occurred.**

Cloud QA: 71492ce9-b661-4645-b089-220beee825cb, source 5d839100efbea1b9e4363047a556e0dd52c168e3, 0.1.2/code 6 (internal QA only, not a reusable Play versionCode). APK SHA256 0ff68a5264033c0b0cb00343dd31d20fbe202c3e8127d9521d39dc907e201b01. Official Google test units only. Production number 7 remains a candidate, not reserved or generated.

Artifact checks passed: permanent package/name, registered Android App ID, exact production publishable Supabase client values present as actual Hermes strings (not credentials logged here), all 3,000 v74 IDs (UTF-8/UTF-16 as encoded by Hermes), target API36, 52 ELF64 libraries with 16 KiB alignment, APK ZIP alignment, iOS local Google module absent from DEX. The SDK's literal `sb_secret_` prefix is not a full server key; checking raw adjacent HBC bytes would falsely concatenate separate strings. Structured string-table inspection found no full secret API key. This is package verification, not a real Android Auth/session test.

Installed on existing Google-APIs AnlaTimerAuth34 with `adb install -r`, retaining the previous install date and package. Its old local QA signer was FAC617…; only a test-only copy was signed with that same existing QA key so no uninstall/data clear was needed. Every non-signature APK entry is identical to the verified cloud artifact; install APK SHA256 2e8d12c96e1f2431aebd8dd269d348c0fd203e435d81bbf6cb219019d6165350. The remote Play upload signer 6DF507… is unchanged and must be used for the eventual AAB. No signing key was created, uploaded or changed.

Prior cleanup authorization was used only for Nov12 Anla compiler intermediates at google-native-20261112/DerivedData/Build/Intermediates.noindex, with no active local build. About 2.00 GB of actual free space was recovered. Sources, worktrees, products, archives, dSYMs, keys, reports and current iOS IPA were preserved. Emulator boot now succeeds. Mac access was restored on 2026-11-28. CUA could reach Chrome, but Android Studio file-dialog calls timed out and the standalone emulator is not an enabled app surface. ADB UI automation has not been used without the owner explicitly requesting that alternative method. That checkpoint preceded the owner’s explicit ADB authorization. Emulator outcomes are now recorded in EMULATOR-ACCEPTANCE-20261128.json; physical Android testing remains unavailable.

Remaining: approve/publish only the Android policy correction on the website; update Data Safety per DATA-SAFETY-REVIEW.md; save new store name/icon and genuine Android screenshots; verify final availability/trader requirements and reviewer credentials. Then close the package gate and produce one AAB, validate it, and report before asking for Play Production upload/review approval.

## Verified inventory

- Play Production access is granted. Production has no release. Existing Alpha 0.1.0 (6) remains distributed; highest Play and EAS Android versionCode is 6. Candidate number 7 is not yet built/reserved.
- Permanent package com.kovynelstudio.anlaezberle and existing signing credentials are retained.
- Existing Android AdMob app ca-app-pub-9642662711398587~8836643534 had no active units. Owner created Android Ana Sayfa Banner /6077280493 and Android Tur Sonu Geçiş /8188438512. App still needs its public Play store association and AdMob review; limited serving is not fixed by client code.
- Android Google uses the existing browser PKCE flow, not the Apple-only local GoogleSignIn module. Backend settings remain unchanged. Read-only hosted checks on 2026-11-27 confirm registration/deletion and Google OAuth/signup/deletion enabled; actual Android sign-in acceptance still remains pending.
- Main/open PR dependency chain remains #25 → #26 → #28 → #30 → intervening iOS source → #33 → native source integration. No merge performed.

## Isolated release behavior

New android-production and android-production-qa profiles share source/configuration except live vs Google sample ad units. Existing production/preview/ads-closed-test and all iOS profiles are preserved. Only new Android profiles set version 0.1.2.

The new Android candidate saves a complete ten-answer round before attempting one ready interstitial on /quiz, then reveals Results after close/error. Unavailable ads do not delay Results. Home/Replay never advertise. Fresh SDK objects reload after dismissal, retaining the previously tested iOS lifecycle controller. Legacy Alpha keeps its existing result-exit/3-round/5-minute behavior; iOS keeps its even-round behavior.

Play's current target audience includes 13–15, 16–17 and adults. There is no new age collection screen. Candidate Android requests are conservatively tagged under regional consent age in both UMP and GMA, remain NPA/G-rated, disable publisher first-party ID and retain blocked AD_ID/AdServices permissions. Unknown age is not asserted adult. Existing consentDecision still requires canRequestAds and applicable storage/basic-ad permissions; TFUA does not bypass this guard. This may restrict serving, especially in the EEA. Alpha/iOS flags are unchanged.

Official evidence:
- https://developers.google.com/admob/android/privacy/gdpr (UMP TFUA does not propagate to GMA)
- https://developers.google.com/admob/android/targeting
- https://developers.google.com/admob/android/interstitial (natural pauses, test ads, retire a shown creative)
- https://developers.google.com/admob/android/privacy/play-data-disclosure (GMA 25.5.0 data disclosure)

## Validation in progress

TypeScript and lint passed. Bank integrity check confirms frozen v71–v73 and active v74 files unchanged. Targeted ad/consent/round lifecycle/native client tests passed (49 before profile gate update; 51 after final targeted changes). Full suite initially found the strict profile allowlist correctly rejecting the two new profiles; validator was extended with exact reviewed profile constraints and its eight tests now pass. Final full suite passed 506/506; the finished QA APK checks passed as recorded above. Email/deletion emulator acceptance and signed Production AAB checks remain pending.

Automated fixture covers five rounds/fifty real engine answers, correct/wrong/final timeout, durable save → ad → close → Results, new preload and non-advertising Home/Replay. This is SDK simulation, not physical Android evidence. Owner has no Android phone and authorized emulator acceptance. No physical acceptance is claimed.

The new production gate is closed pending exact QA APK and payload verification. The source hash excludes only its own acceptance record and documents, so it works without .git and cannot require a self-referential commit SHA. Old Alpha APK acceptance is not reused. No AAB, Play upload, live backend mutation or store publication has occurred. The user has authorized one AAB only after readiness; Play upload/review still requires final approval.

## Additional verified state

- Full suite: 506/506 passed before the build-hook-only payload gate update; 13 targeted profile/source-gate tests passed after it. TypeScript/lint passed. No question or gameplay records were edited.
- First cloud request 8403a9c0 was canceled while still queued because EAS local config resolved the old version; no APK/AAB produced. Explicit ANDROID_BUILD_TARGET now makes local/worker resolution agree. QA request 71492ce9-b661-4645-b089-220beee825cb uses source 5d839100, version 0.1.2/code 6, official sample ads, reused managed signing. Its job finished successfully; no Production AAB has started.
- QA source differs from the later branch only by the release acceptance hook/hash, policy prose, a comment, tests and docs. No ad/game/Auth native behavior was changed after this QA snapshot.
- Existing AnlaAdsTest36 installed APK is signed with SHA256 FAC61745DC0903786FB9EDE62A962B399F7348F0BB6F899B8332667591033B9C (different from the Play upload identity). It was backed up without data changes; no incompatible update or uninstall was attempted. No AVD or app data was deleted; AnlaTimerAuth34 was subsequently updated as recorded above.
- Initial emulator starts were blocked by low disk; the authorized old compiler-cache cleanup resolved the boot block. No simulator, key, worktree, iOS package or user data was deleted. At that historical checkpoint emulator control was blocked. Subsequent authorized ADB outcomes are recorded below; physical Android success is not claimed.
- Live read-only backend proof: online_scope/live_dataset bank-v74, live_enabled/content_approved true, 3000 online rows/live rows/answer keys. No new migration or flag changes performed.
- Play declarations currently say contains ads and does not use advertising ID. Target audience is 13–15, 16–17, adults; existing IARC regional ratings are retained (PEGI12/IARC12+, ESRB13+). The technical manifest must still be verified in the built artifact.
- Data Safety corrections and website mismatch: see DATA-SAFETY-REVIEW.md. The in-app Android policy paragraph is prepared on this branch; live web policy has not been deployed/merged. Store metadata still needs final current-candidate evidence/screenshots before Production.

## 2026-11-28 continuation

- Additional cleanup removed only the Anla Nov12 `DerivedData/ModuleCache.noindex` cache (421,801,984 allocated bytes). Free space measured 3,986,128,896 → 4,411,187,200 bytes (425,058,304 bytes gained). Existing code, all worktrees, archives, installed app data, keys and reports were retained. Combined with the preceding compiler-intermediate cleanup, approximately 2.43 GB of free space was recovered across the preparation.
- Existing AnlaTimerAuth34 is booted and the existing 0.1.2/code6 QA installation is retained; no new build or reinstallation was made today.
- The final package's public client configuration successfully called anonymous `online_service_capabilities` and `google_auth_capabilities` over HTTPS (both HTTP200): registration/deletion and Google OAuth/signup/deletion true. This is a configuration/API reachability check, **not** a real Android login, registration or deletion acceptance. No hosted write occurred.
- Android Studio could start, but the native Open File/Project dialog became inaccessible through CUA (timeouts). Chrome accessibility worked, so Mac lock is not the current blocker. No unrelated app/project was changed. No claim of Android app failure is made: UI gameplay/Auth/ad acceptance has not run.
- Before the explicit ADB authorization, emulator acceptance awaited the owner’s choice of control method. Later ADB results are below. Only official sample ads were exercised; no real-ad clicks or artificial real-ad impressions were generated.

## Emulator acceptance after ADB authorization

- The owner explicitly requested ADB UI automation restricted to AnlaTimerAuth34. Only the existing verified QA APK was used; no new APK, app code or native dependency was built.
- Five complete ten-question rounds ran in process 17871 without a restart. All five showed the official Google test interstitial before Results. Native AdActivity create/finish events and fresh screenshots corroborate the sequence. Dedicated SDK LOADED callback logging was not enabled, so no such trace is claimed. The first round contained ten timeouts while UI tooling was being diagnosed; later rounds included selected correct/wrong answers and the fifth final-question timeout.
- Original two games/200 score/20 XP remained. After five rounds: seven games, 1,000 score, 100 total XP and level two. A separately cold-started offline ten-question round completed directly to Results without an ad; eight games then persisted. Wi-Fi and mobile data were restored.
- Google browser PKCE completed with an existing owner account, authenticated social UI opened, and the verified-email account session survived process termination/relaunch. Local sign-out completed. No owner/reviewer account was deleted or edited. A disposable email QA registration form is prepared; only the owner will enter its password. The owner has since submitted registration and observed verification pending; email confirmation and deletion remain unaccepted.
- Category/easy navigation and its timed first question, plus daily entry and its timed first question, rendered correctly. Full category/daily completion is not inferred from the Quick Play test. No EEA UMP form or refusal test passed; no debug consent/age bypass was introduced.
- Four genuine Android 1080×1920 PNG captures were prepared privately (home, categories, question, profile), without compositing/cropping/iOS imagery. The temporary emulator viewport was restored to its original 720×1600 / 320 dpi. Screenshot asset rules: https://support.google.com/googleplay/android-developer/answer/9866151 . No Play assets/forms were saved.
- Structured outcomes and evidence hashes are in EMULATOR-ACCEPTANCE-20261128.json. Private screenshots, account UI dumps and credentials are excluded from Git. Auth/deletion acceptance subsequently passed as recorded below. Production remains gated on website/Data Safety/store readiness.

## Final Auth acceptance and policy preparation

- Disposable email registration was completed by the owner. The latest confirmation link was opened inside emulator Chrome and returned to the native app. Its Account screen showed the exact disposable email as verified with a session. After local sign-out, the owner entered its password and the authenticated social screen opened. The session persisted after process termination/relaunch.
- The exact disposable account was reconfirmed before opening the two-stage deletion UI. The owner personally entered the password and final deletion confirmation. The app returned to Sign In; a SELECT-only hosted check returned zero matching Auth users. Local eight-game / 1,000-score / level-two progress remained. No real/reviewer account or backend policy was changed. Passwords, verification links, sessions and raw account screenshots were not committed.
- Latest Play CSV export still contains ten selected data types. A private reviewed CSV adds Crash logs and Other user-generated content, enables OAuth and corrects mandatory SDK collection flags: twelve types, 26 response edits. No CSV was imported and no form attestation saved. Existing account deletion URL, TLS declaration and unrelated answers are preserved. The optional separate data-deletion response remains as exported; it is not guessed.
- Current live web and Play listing retain outdated closed-beta signup wording; live Android advertising disclosure still says no real revenue ads. The Android policy source received only a prose/date correction. TypeScript and the changed file ESLint passed. Functional QA source remains unchanged.
- Main-only web policy change is isolated in draft PR #34 (f2aa21f67f093b468da52912d318d3638317613c), one file, based on 1c6a3d8. Local TypeScript and file ESLint passed; Vercel Preview was pending at creation. No main merge or Production deployment is authorized/performed.
- The owner has no physical Android device. Emulator acceptance does not claim physical or Play App Signing delivered installation acceptance. Production gate remains closed; no Production AAB, Play upload/review or Alpha change has occurred.

## Corrected CSV and current publication checks

- The owner’s invalid-header error was reproduced. The prepared file had a UTF-8 BOM; Google’s sample and exported header did not. A byte-only repair removed the BOM with identical 782 parsed rows/twelve types. Play accepted the corrected file and enabled Import. No import, attestation or final save has been performed by the agent.
- PR #34 Vercel Preview text was verified in the actual browser, including the full Android NPA/G/TFUA/first-party-ID paragraph. The narrow main/Vercel approval was requested only after these checks; no merge/deployment has occurred.
- Play was refreshed on 2026-11-28: Production inactive with access granted, uploaded version codes 6, 5 and 2, highest 6. Alpha 0.1.0(6) remains distributed. Its 9/178 field is country coverage, not a tester count. Code 7 remains an unreserved candidate; no AAB exists.
- Owner selected broader Production distribution; the exact countries are requested and have not been selected. Android, iOS and other worktrees are preserved.

## 2026-11-29 owner decisions and CI blocker

- Owner imported the corrected CSV. A fresh Play form export was compared with the prepared file: all 782 question/response rows match, twelve selected data types, zero differences. Final attestation/save is still pending; no legal declaration is inferred from import.
- Owner explicitly approved only PR #34 main/Vercel publication and selected all supported Google Play countries/regions for Production preparation. Production availability is not yet saved; no upload/review approval was given.
- PR #34 has eight failed Actions checks, despite successful local checks and Vercel Preview. Actual job logs show Playwright 1.56.1 (settings/canonical) and 1.59.0 (audio Chromium) cannot install browsers on ubuntu26.04-x64. The affected browser tests did not start. Main was not merged with failed checks.
- A separate draft PR #35, commit 30689f557052a6789a80169d162530475b6df997, changes only three standard hosted runner labels to ubuntu-24.04 and the corresponding CI documentation. No SDK/test logic/security permission changes. Its real Actions runs are in progress. This separate CI main merge still needs narrow owner approval after verification; PR #34 approval does not cover it.
- Chrome native UI access timed out twice after interruption; owner asked to check Mac/Chrome access. No new AAB, store save, main merge, Alpha or hosted backend change occurred.

## 2026-11-29 approved CI/policy publication and store preparation

- PR #35 was explicitly approved and merged at 90f3df3. Correct job count: nine Actions jobs succeeded (quality 1, canonical/local server 1, settings 5, audio 2), plus Vercel. Eight was the count of previously failed jobs, not the successful total.
- PR #34 then received main as its base. Its only changed file remains privacy.tsx; blob 71b5a19f7409dfe3a9ec44aa2303f3a9e79bc314 is identical to the originally approved f2aa21f. All nine Actions jobs and Vercel passed at 229c9c9. Under the existing narrow approval it was merged at 61868e3e7afbb4ff50e9d1157cabdd3614c90ada. Vercel Production succeeded, and actual Chrome rendering confirmed the Nov28 date, current Android live-ad paragraph and publisher first-party-ID text. HTTP200 alone was not treated as rendered-text proof.
- Owner saved Production countries: Play shows Targeted (178), including Rest of World. Alpha is not synchronized with Production and remains targeted to nine countries, active code6. No release upload/review occurred.
- Corrected twelve-type Data Safety CSV was reimported after the unsaved tab had reset; OAuth is selected. A draft save returned Changes saved. Final attestation/review submission remains pending.
- Booting the existing QA AVD restored an old code5/20XP snapshot. The exact existing verified code6 sample-ad APK (2e8d12c9…6165350) was installed with -r, no uninstall/clear/new build. That snapshot's20XP survived. This does not claim the earlier eight-game session was restored; its prior five-round evidence remains separately retained.
- Owner completed current reviewer-password login in the correct QA app. ADB verified the authenticated social title with no SignIn/password form; no password/PII dump was logged. Owner then entered the same existing password only into Play's private first-reviewer record; Play confirmed Change saved. The password was not rotated, and the second player/iOS review credentials were not changed.
- No Production AAB has been produced. Store name/icon/screenshots, final Data Safety owner acceptance and exact package readiness remain before the one authorized AAB; Play upload/review still needs final approval.

- Follow-up: owner completed Data Safety final Save after live policy verification. Play explicitly confirmed saved and directs review submission from Publishing overview; no review was sent. Turkish default store form is open for the owner's name/description entry. Prepared text remains unchanged; visuals and the one Production AAB remain pending.
