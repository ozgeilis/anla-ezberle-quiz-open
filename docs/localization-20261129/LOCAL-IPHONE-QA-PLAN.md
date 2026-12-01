# Local iPhone bilingual acceptance — exact candidate

Runtime source: `3a0294631d349bf4a90c98a7ac2de26d109b74bd`, PR #36 on the
existing isolated localization branch. Both CI runs passed: 46365129851 and
46365129919, including 554 tests and five English browser rounds / 50 answers.
English content has agent editorial acceptance; release approval is still closed.

Unsigned Release/iphoneos/arm64 compilation PASSED in 360 seconds. The generated
provider compiled both LocalizationModule.swift and GoogleNativeSignInModule.swift.
The staged candidate contains TR/EN native locale resources, 25 SDK privacy
manifests and all 3,000 unchanged question IDs (verified using Hermes string
representations). Its test-only ad configuration and public client endpoint/key
presence were checked. This does not prove actual Auth/network/device operation.
See unsigned-iphone-qa-candidate.json. No signing, installation or IPA occurred.

Prepared Hermes JS SHA256:
`9b5d5c9e71971a607af516c782cdcef92eee3cd70ded51470d5cb45bfb5c511c`.
The native project was generated from this worktree's tracked CNG configuration
and tracked Google native module. The previous Pod lock was retained: no old Pod
version changed; only ExpoLocalization 58.0.5 was added. Its own privacy manifest
declares no collected data or tracking and a UserDefaults API reason; the app's
existing Auth/AdMob data handling is not claimed to disappear.

## Scope requiring exact local signing approval

After successful unsigned Release/arm64 compilation, sign ONE local iPhone QA
application with the existing Development identity, Team W7CRC43SHP and registered
Bundle ID `com.kovynelstudio.anlaezberle`. Use the existing valid development
provisioning profile and its registered phone; create no certificate or profile.
Local QA metadata is 0.1.3 (19), not an uploaded or reserved store build number.

The only advertising requests use Google TEST banner/interstitial units. The
existing registered iOS AdMob App ID is retained so the actual UMP app configuration
can be checked. Real ad-unit configuration is absent; realAdsEnabled=false.
Do not click advertisements. Auth uses the existing Frankfurt publishable client
configuration, never a service role or private server key. Google/Apple Sign-In,
ATT/UMP order, ad timing/frequency, Turkish bank, question identities and XP schema
are unchanged. The already separately approved backend rollout is independent.

Install as an in-place update to the same Bundle ID. Do not uninstall the current
App Store 0.1.2 (18), clear app data, reset privacy permissions or rewrite saved
progress. The current App Store app does not expose its container to developer
tools; a local data backup has NOT been claimed. The owner's pre-update games and
XP observations are recorded privately. Verify these in the app immediately afterward; if
installation requires removal or a different identity, STOP instead of deleting.

Preserve all previous packages and evidence. Make no IPA, AAB, store upload,
distribution, main merge, legal declaration, new backend change or general-push
enablement as part of this local signing/install scope. Temporarily open only the
development-build guard after this exact approval, restoring its original bytes
immediately after the prerequisite check. Store/release acceptance gates stay false.

## Genuine device acceptance

1. Confirm retained games/XP, existing result history, new/old session continuity.
2. Confirm automatic phone-language selection separately from saved manual choice;
   English and Turkish settings persist on relaunch. Change only this app's
   preferred language when OS-controlled prompts need checking, not the phone's
   region or account. Do not reset progress to test first launch.
3. In English, Quick Play five rounds / 50 questions in one application session:
   English questions/options/explanations, 20 seconds, final-question timeout,
   saved result/XP, existing every-two-round ad policy before the result, one
   attempt per eligible round, reload after ad close, no second ad on result exit.
   No fill/offline must not block results. Test ads only; no synthetic real traffic.
4. Category/difficulty, daily game, old history, long English layouts, technical
   terminology glyphs and VoiceOver. Mark unobserved cases pending.
5. Existing Google/Apple/password Auth, cancellation, return callbacks and session
   persistence: owner completes any credentials/system confirmation. No real
   account deletion. Genuine new English/TR mail needs separately approved hosted
   templates and exact callbacks; the isolated SMTP test is not hosted acceptance.
6. Controlled bilingual online scoring/live and OS notification delivery need two
   authorized test sessions and current rollout eligibility. General push stays
   OFF. Do not silently add test actors or enable delivery for everyone.
7. Google-owned UMP and Apple-owned ATT wording follow OS/SDK language. Hosted
   message-language configuration remains unread because browser access is blocked;
   do not mark those controls English from an English in-app screenshot alone.

This is a QA plan, not a claim that physical testing or publication readiness passed.
