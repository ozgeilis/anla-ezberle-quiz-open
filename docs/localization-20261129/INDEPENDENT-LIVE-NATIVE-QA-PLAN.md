# Independent live pace — exact local native QA plan

Runtime source: `57248077056983d9c72f129c3ce4a639a82be3f4`.
Both GitHub workflows for that runtime passed: 46598544797 (localization/browser)
and 46598544948 (isolated server/Auth), including 555 automated tests.
The separately approved hosted migration/Edge/flag is applied, as recorded in
independent-live-application.json. No new code is proposed by this QA plan.

## Prepared packages; signing and installation NOT performed

The native graph and asset sources are unchanged from the already compiled and
accepted 3a02946 base. Reuse those exact native outputs; no Xcode/Gradle/EAS native
compile, IPA, AAB, new certificate or new key is needed.

| Target                           | Local identity                                | Exact embedded JS SHA256                                           |
| -------------------------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| iPhone 11                        | Same Bundle/Team; local QA 0.1.3 (20)         | `508f997e0845d7a1763dd47dfa65ef1165ac593d6f72d9c1e7ab808f020622ea` |
| AnlaTimerAuth34 Android emulator | Same package, existing local QA versionCode 7 | `7537a1f37388a0c67188d61f06df7ace2daf816e88799b05c26ebbaef159a57b` |

The iPhone candidate's 231 compared native/resource files are byte-identical to
the prior app; only JS, local CFBundleVersion and obsolete bundle sealing differ.
The Android candidate changes only JS and obsolete signature entries; every
compiled native/resource entry is byte-identical, all exported resource names
exist in the compiled resource table and 16 KiB ZIP alignment passes. Its unsigned
APK SHA256 is `3e80ac843e82b2e333a22fdbc4b3f7caa0a4f1f244ade30df46e25bc1b388a1d`.
VersionCode 7 here is a local QA identity, not a new store release/version choice.

Both resolved public configurations equal their prior QA configurations: same
production public Supabase endpoint/publishable key, native Google/Apple setup,
only test ads and no real iOS ad units. No administrator key is embedded.
Previous native outputs, signing material and QA proofs remain intact.

## Approval A — local signing and update

After exact-scope approval only:

1. Verify the source, hashes and same-device signing prerequisites again. Seal the
   iPhone candidate with the same existing Development certificate/Team/profile.
   Apply the existing ios-store-approval development gate only for this accepted
   exact source/JS, restoring its original bytes immediately after the check.
2. Sign the prepared Android QA APK with the same existing emulator-compatible
   debug key. No production signer, Play credential or new key is used.
3. Update only the paired iPhone 11 and AnlaTimerAuth34 emulator in place. Never
   uninstall, clear storage, reset permissions or replace user accounts. If the
   existing identity does not allow an update, stop rather than deleting data.
4. Compare progress/session preservation, then observe the newly changed flow.
   Old rooms intentionally retain the old shared clock. Create one fresh opt-in
   room for acceptance; do not judge the new flow using the old room.

No extra backend, main, Alpha, store or public web change belongs to this scope.
No physical behavior is claimed from package inspection or simulation.

## Approval B — one additional operator acceptance game

The earlier permission covered one shared-clock game only. It does not authorize
another game with the operator account. If separately approved, use only its
existing Android session as one English opponent to the owned Turkish iPhone test
profile for **one additional** controlled ten-question acceptance game. Normal
match/score/XP records may be produced. Do not change its password, moderator
role, permissions, public profile or privacy choices; do not delete any account.

The owner controls phone answers. Emulator automation uses fresh screen state and
ordinary visible answers, never server keys or real ad clicks. Check that early
answers advance that player immediately, the opponent stays on their own question,
a final-question timeout works, the first finisher sees waiting with no review,
and both finishing releases the same grading/XP/history in TR and EN. Resume/get
must not replay an answer or duplicate results. If two-device evidence cannot be
captured, retain that limitation rather than marking acceptance complete.

Approvals A and B may be accepted independently. Without B, use of the operator
account stops; a separately authorized second test session is needed for the
bilingual two-player acceptance.
