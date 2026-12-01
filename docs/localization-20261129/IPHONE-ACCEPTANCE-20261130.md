# iPhone bilingual QA — observed subset, not release acceptance

Runtime `3a0294631d349bf4a90c98a7ac2de26d109b74bd`; Hermes JS SHA256
`9b5d5c9e71971a607af516c782cdcef92eee3cd70ded51470d5cb45bfb5c511c`.
The native module was compiled from this worktree, not a reused old native app.
The owner explicitly approved the exact local signing/update plan. Development
signature/profile/Team/Bundle ID were checked, installation succeeded and device
inventory showed the expected QA 0.1.3 (19). No uninstall/reset command, certificate
creation, IPA/AAB, upload or store submission occurred. The development guard was
restored byte-for-byte; store/release gates stay closed.

## Physical observations reported by the owner

| Check                           | Actual evidence                                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Existing progress               | Owner reported old score/progress retained after update.                                                                    |
| Phone Turkish                   | App opened in Turkish.                                                                                                      |
| Phone changed to English        | App changed to English.                                                                                                     |
| Manual Turkish on English phone | Turkish survived complete close/relaunch.                                                                                   |
| Manual English                  | English selection persisted.                                                                                                |
| Existing online session         | Play with Friends opened the existing online/profile-completion screen.                                                     |
| Google and Apple native sign-in | Owner performed the requested existing-account flows and reported no error. No credential entered the report.               |
| English Quick Play              | Owner reported five rounds, test advertising and no text/layout error. This was not a five-round SDK event/process capture. |
| Interstitial position           | Owner explicitly confirmed ad before result, result after closing.                                                          |
| Daily game                      | Owner reported result shown, English explanations, original Turkish citations and no extra ad on Return Home.               |

Selective app-data snapshots were taken privately AFTER installation. Across the
later snapshot comparison three additional ten-answer v74 rounds were recorded,
and all records in that earlier snapshot remained unchanged. This is not a
byte-for-byte comparison with the inaccessible pre-update App Store container,
nor proof that all five reported rounds shared one process/language. The owner's
initial score value was a total-score observation, not an independently measured
XP value. Private progress/callback/account data is not committed.

## Original citations

The solo review screen renders the unchanged canonical source title/URL separately
from the localized question and explanation. Proper names, original publication
titles, original source locators and Turkish source links are intentionally kept,
as required. No English edition or translated primary quotation is invented.
This distinction was already specified in GLOSSARY.md. Source titles are not proof
that every English question is independently expert-reviewed.

## Still unaccepted

The requested final-question timeout has not yet been independently observed in
the new native QA records. Play Again's no-extra-ad behavior has not been explicitly
reported in this device session. VoiceOver, all flagged specialist typography,
signed-in cross-language scoring/live rooms, real localized OS notification
delivery, actual English UMP configuration/forms and hosted bilingual email/callback
acceptance remain open. Unit/browser/isolated SQL/Auth evidence and earlier Turkish
acceptance remain separate. Android emulator acceptance is pending a single new
test-ad QA APK; physical Android hardware is unavailable.

No readiness.json flag or per-question release approval is promoted by this report.

## Hosted English confirmation checkpoint

After the exact owner-approved five-field hosted email rollout, the owner created
a new owned test account in the English iPhone interface, reported both subject
and body in English and a native return to Profile. A restricted read-only server
query confirmed one matching test account, email confirmation and a sign-in. The
owner then signed out and successfully signed in with the new password, separately
from the callback session. No password, email link or account record is committed.
TR confirmation and TR/EN recovery remain separate pending acceptance items.

The owner subsequently reported successful English password recovery through the
same iPhone, password save and subsequent login. This is owner-reported physical
flow acceptance; no raw email body, secret, reset URL or password was captured.
Turkish recovery and Turkish confirmation remain separately unaccepted.

The owner explicitly confirmed Turkish subject/body and successful password save
and subsequent login for the same account's Turkish recovery flow. Only Turkish
new-account confirmation remains pending among the four hosted mail paths.

## Hosted Turkish confirmation and mail gate closure

The owner explicitly confirmed Turkish email subject/body and a same-iPhone
return to Profile for a separately owned new test account. A restricted server
query confirmed the expected single account, email confirmation and sign-in.
Together with English confirmation, fresh password login, and TR/EN recovery
above, the four genuine hosted mail paths are accepted. The isolated SMTP tests
retain separate consumed/expired/wrong-PKCE proof. No links or credentials are
committed. Email localization readiness is now true. Local game presentation is
also marked integrated on the prior browser/iPhone/emulator evidence; this does
not close online, whole-interface or full cross-platform release acceptance.
