# Child-area privacy and advertising review — 2026-12-06

This is a review draft, not a compliance certification or an instruction to publish.

## Current owner decision — 2026-12-07

The owner explicitly decided **no advertising in the children's section**, superseding the earlier request for child ads. The existing implementation already makes no child ad request and mounts the child UI outside the ad/account/social/push providers. Do not implement the previous child-ad plan. Adult advertising, UMP and ATT are unchanged. No new age-selection or parental-confirmation step is authorized or added.

Child-ad enablement is no longer a release deliverable. Whole-app first-launch/in-flight SDK behaviour, store audience/privacy declarations and native acceptance remain unverified; parental supervision and absence of ads in one section do not by themselves prove a platform-policy exemption. The following 2026-12-06 analysis is retained as historical evidence, including the superseded advertising request.

## Google Play

Adding a 7–12 section changes the app's intended audience. Before release, the owner must review Target Audience and Content, IARC and Data Safety. Google considers the actual imagery/content as well as declarations. A mixed-audience app must not transmit advertising/device identifiers for children or users of unknown age. If ads are served to those users, the exact SDK version, age screening and Families requirements matter. NPA/G-rated/under-consent flags alone do not establish compliance. [Google Families requirements](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en), [data practices](https://support.google.com/googleplay/android-developer/answer/11043825?hl=en).

## Apple

A separate learning section does not automatically put the whole app in the Kids Category or satisfy its rules. Kids Category apps have restrictions on third-party advertising, analytics and external links. “For Kids/For Children” in store metadata is reserved for the Kids Category; this PR changes no store metadata. Review the whole app's audience, age rating and privacy declarations before choosing a category. A local arithmetic exit challenge is not evidence of parental consent or a verified age screen. [Apple 1.3 / 5.1.4](https://developer.apple.com/app-store/review/guidelines/#kids-category), [age-appropriate experiences](https://developer.apple.com/kids/).

## What the code does and does not prove

- Child UI has no ad request, Auth/social/push provider, external link or sign-in. It only stores learning history locally. The adult section retains its existing ad logic and units.
- On cold restore into child mode, adult providers do not mount. On entry, they unmount. Existing `OnlineProvider` cleanup unsubscribes and calls `stopAutoRefresh`; its client is lazily constructed. Existing `AdProvider` cleanup increments generation and disposes the fullscreen ad. No SDK, session key, credentials or backend configuration was changed.
- These cleanup paths prevent new component-driven operations; they cannot retract already-sent traffic. Native SDKs may retain internal state or complete in-flight requests. No packet capture or native SDK network audit has been performed.
- **Unresolved release issue:** a first launch into adult Home can run the existing UMP/ATT/ad setup before someone chooses the child section. The app does not yet have a validated whole-app neutral age/child-routing policy. The exit challenge does not resolve that. Do not release this mixed-audience change by relying only on the child-screen ad switch.
- Proposed next step is a scoped, reviewed whole-app audience boundary before SDK startup, an audit of the precise compiled SDKs/identifier traffic, and owner-approved store/privacy updates. No child ads should be enabled without that review. No age or child contact data was collected by this PR.

Existing Auth lifecycle was compared with [Supabase stopAutoRefresh](https://supabase.com/docs/reference/javascript/auth-stopautorefresh) and [startAutoRefresh](https://supabase.com/docs/reference/javascript/auth-startautorefresh). This was a local code/doc review, not a live configuration change or a new account/session test.

## Historical owner decisions — 2026-12-06, superseded for child ads

The owner explicitly rejected adding an age scale/age-selection screen. The app remains adult-oriented with a separate section children may use on an adult's phone. No new age collection or age UI is authorized by this decision. Device ownership does not determine the current player's age. It therefore does not prove that mixed-audience obligations or identifier restrictions are inapplicable. No live declaration is being made in this PR.

The owner's subsequent instruction **requests advertising in the child section too**. It supersedes ad-free as the product goal; it does not establish SDK/policy readiness. The current implementation still makes no child ad request. TR/EN promotional copy no longer promises an ad-free future product. Account-free learning and separate local progress remain unchanged.

The full Google Play Families policy, **Ads and Monetization → Ads SDKs**, explicitly requires age-screening measures for apps targeting children and older users. The separate APIs/SDKs clause permits implementations that collect no child data, but that clause must not be treated as an exemption from the advertising-specific age-screening requirement. Applying child treatment to every unknown user is a conservative data measure, **not demonstrated permission to omit the required screening**. This conflicts with the current no-age-selection product instruction. Do not invent an exception, label a math exit challenge an age check, or silently add screening.

Under that superseded advertising goal, child advertising was a **release/enablement gate** until the audience decision and whole-app SDK boundary are resolved and the precise SDK/ad-serving configuration is verified. See the concrete [child-advertising plan](CHILD-ADVERTISING-PLAN.md). Adult ad configuration, live AdMob/UMP settings and store declarations have not been changed.
