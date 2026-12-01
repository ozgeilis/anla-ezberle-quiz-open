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
CFBundleAllowMixedLocalizations is enabled as documented by Expo. The default product name remains Turkish. The iOS development-region fallback is
English for the case where none of the OS-preferred languages is supported. Apple
can select a later supported language from the OS preference list before using
that fallback; its system dialog selection is not forced to match the app's
first-preferred-language resolver or saved manual choice. The app's JS resolver
still follows the requested first-language rule. Android default launcher branding
remains Turkish when no matching resource exists; the in-app UI uses English.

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
- [Apple language selection](https://developer.apple.com/library/archive/qa/qa1828/_index.html): preferred supported languages and development-region fallback.
- [Apple Core Foundation keys](https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html): CFBundleDisplayName localization.

Do not mark cross-platform acceptance or complete English support true based on
these resource tests. Full content, online/live, email and physical/native checks
remain open in readiness.json.

## Google-owned consent message localization (2026-11-30)

The app keeps its existing UMP request/form sequence and never translates Google
or Apple-owned controls itself. Google documents that message language is chosen
from the device setting and the message's configured additional languages; a
non-matching language uses the configured default. Before native acceptance, inspect
only this app's existing iOS and Android AdMob messages. To support the requested
TR/EN/unsupported-language fallback, prepare English as the default and Turkish as
an additional language, preserving every existing consent choice, partner and
app association. Do not create a new message or change another app.

The hosted message-language configuration has not yet been read or changed in this
localization task because local browser access is blocked. A successful in-app
English render does not establish that the actual UMP form is English. Confirm on
a test-ad QA build with legitimate SDK debug geography if needed; do not reset
real privacy decisions or generate real advertising traffic. Manual in-app language
selection does not override the OS language of Apple/Google-owned dialogs.

Primary sources: [AdMob Privacy & messaging](https://support.google.com/admob/answer/10107561?hl=en),
[message languages](https://support.google.com/admob/answer/10113207?hl=en),
[UMP iOS setup](https://developers.google.com/admob/ios/privacy).
