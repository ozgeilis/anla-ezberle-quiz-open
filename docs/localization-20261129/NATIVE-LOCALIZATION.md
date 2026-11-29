# Native language resources — preparation only

`app.config.ts` maps tr/en to `src/localization/native/tr.json` and `en.json`.
The installed Expo config plugins resolve the iOS and Android sections separately:

- iOS: CFBundleDisplayName and NSUserTrackingUsageDescription.
- Android: app_name only; no iOS tracking permission is injected into Android.

The Turkish ATT explanation exactly matches the existing default ad-plugin text.
The English version conveys the same device-identifier sharing, ad-serving and
measurement purposes and the ability to continue playing without permission.
Only localized presentation is added. Tracking authorization, SDK initialization,
UMP/ATT ordering, ad age/frequency policy and Auth configuration are unchanged.
CFBundleAllowMixedLocalizations is enabled as documented by Expo. The existing
Turkish development-region fallback and default product name remain unchanged;
unsupported native-system language fallback is not claimed English. The in-app
JS language resolver still selects English for unsupported device languages.

The app's manual language selector does not force a second ATT prompt or replace
Apple/Google-owned form controls. Native permission text uses the OS-selected app
language. Existing authorized/denied/restricted status and privacy choices remain
intact. Google UMP message-language delivery needs its own genuine device check;
this task does not alter a hosted AdMob message.

## Evidence and limits

The installed Expo 58 config-plugin locale resolver was executed with both actual
JSON paths. Its Android writer generated isolated TR/EN XML resources in a unique
temporary fixture; the default resource and other project files were not touched.
The fixture was removed after reading the output. The tests prove resolver/writer
compatibility, not successful iOS Xcode generation, signing, SDK prompt rendering or
physical iPhone/Android acceptance. No prebuild, IPA, AAB or store update was run.

The first TypeScript check caught a test fixture's widened JSON orientation type.
The fixture is now explicitly typed as ExpoConfig; no application configuration
was loosened to satisfy the test. The corrected checks must pass before commit.

Official references, checked 2026-11-29:

- [Expo localization guide](https://docs.expo.dev/guides/localization/): locales JSON, platform sections, mixed-localization flag and localized permission text.
- [Expo TrackingTransparency](https://docs.expo.dev/versions/latest/sdk/tracking-transparency/): localized NSUserTrackingUsageDescription belongs in iOS locale resources.
- [Apple Core Foundation keys](https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html): CFBundleDisplayName localization.

Do not mark cross-platform acceptance or complete English support true based on
these resource tests. Full content, online/live, email and physical/native checks
remain open in readiness.json.
