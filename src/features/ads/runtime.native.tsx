import React from "react";
import type { AdsRuntime, BannerProps } from "./runtime.types";
import { consentDecision } from "./consent";
import { createInterstitial, type InterstitialPort } from "./interstitial";
import { createRewarded } from "./rewarded";
import { createInterstitialCycle } from "./interstitialCycle";
import { createAdInitializer } from "./initialization";
import { adConfig } from "./adConfig";
import { mayUseAdvertisingTracking } from "./tracking";
import { withAdRequestTimeout } from "./requestTimeout";
import { authorizeAdConsent } from "./consentAuthorization";
import { presentPrivacyOptions } from "./consentFlow";
import { measureInstalls } from "./measurement";

export async function loadAdsRuntime(): Promise<AdsRuntime> {
  // An older installed development client must fail safely, rather than crash
  // at module import while opening a non-ad screen.
  const sdk = await import("react-native-google-mobile-ads");
  const requestOptions = { requestNonPersonalizedAdsOnly: true };
  const initialize = createAdInitializer({
    configure: async () => {
      if (adConfig.roundEndPlacement)
        await sdk.default().setPublisherFirstPartyIdEnabled(false);
      await sdk.default().setRequestConfiguration({
        maxAdContentRating: sdk.MaxAdContentRating.G,
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: adConfig.underAgeOfConsent,
        testDeviceIdentifiers: ["EMULATOR"],
      });
    },
    initialize: () => withAdRequestTimeout(sdk.default().initialize()),
    mute: () => sdk.default().setAppMuted(true),
  });
  const consentOptions = {
    // UMP does not forward TFUA to GMA: set it separately on both requests.
    tagForUnderAgeOfConsent: adConfig.underAgeOfConsent,
    ...(adConfig.consentDebugEea
      ? { debugGeography: sdk.AdsConsentDebugGeography.EEA }
      : {}),
  };
  function Banner({ width, onLoaded, onFailed }: BannerProps) {
    return (
      <sdk.BannerAd
        unitId={adConfig.bannerUnitId ?? sdk.TestIds.ADAPTIVE_BANNER}
        size={sdk.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        width={width}
        requestOptions={requestOptions}
        onAdLoaded={onLoaded}
        onAdFailedToLoad={onFailed}
      />
    );
  }
  return {
    async consent(interactive) {
      await withAdRequestTimeout(
        sdk.AdsConsent.requestInfoUpdate(consentOptions),
      );
      if (interactive) await sdk.AdsConsent.loadAndShowConsentFormIfRequired();
      const decision = await consentDecision(sdk.AdsConsent);
      await measureInstalls(decision.allowed);
      return authorizeAdConsent(
        decision,
        adConfig.requiresTrackingAuthorization,
        () => mayUseAdvertisingTracking(interactive),
      );
    },
    async privacyOptions() {
      const info = await withAdRequestTimeout(
        sdk.AdsConsent.requestInfoUpdate(consentOptions),
      );
      const formPresented = await presentPrivacyOptions(
        info.privacyOptionsRequirementStatus,
        () => sdk.AdsConsent.showPrivacyOptionsForm(),
      );
      const decision = await consentDecision(sdk.AdsConsent);
      await measureInstalls(decision.allowed);
      const authorized = await authorizeAdConsent(
        decision,
        adConfig.requiresTrackingAuthorization,
        () => mayUseAdvertisingTracking(true),
      );
      return { ...authorized, formPresented };
    },
    initialize,
    interstitial(onReady, canLoad = () => true, wantsAd = () => true) {
      const events = {
        loaded: sdk.AdEventType.LOADED,
        opened: sdk.AdEventType.OPENED,
        closed: sdk.AdEventType.CLOSED,
        error: sdk.AdEventType.ERROR,
      };
      const createPort = (): InterstitialPort => {
        const ad = sdk.InterstitialAd.createForAdRequest(
          adConfig.interstitialUnitId ?? sdk.TestIds.INTERSTITIAL,
          requestOptions,
        );
        return {
          load: () => ad.load(),
          show: () => ad.show(),
          destroy: () => ad.destroy(),
          listen: (event, fn) => ad.addAdEventListener(events[event], fn),
        };
      };
      return adConfig.roundEndPlacement
        ? createInterstitialCycle(createPort, onReady, canLoad, wantsAd)
        : createInterstitial(createPort(), onReady);
    },
    rewarded(onReady, onFailed) {
      const ad = sdk.RewardedAd.createForAdRequest(
        adConfig.rewardedUnitId ?? sdk.TestIds.REWARDED,
        requestOptions,
      );
      return createRewarded(
        {
          load: () => ad.load(),
          show: () => ad.show(),
          destroy: () => ad.removeAllListeners(),
          listen: (event, fn) =>
            event === "loaded"
              ? ad.addAdEventListener(sdk.RewardedAdEventType.LOADED, fn)
              : event === "earned"
                ? ad.addAdEventListener(
                    sdk.RewardedAdEventType.EARNED_REWARD,
                    fn,
                  )
                : ad.addAdEventListener(
                    event === "closed"
                      ? sdk.AdEventType.CLOSED
                      : sdk.AdEventType.ERROR,
                    fn,
                  ),
        },
        onReady,
        onFailed,
      );
    },
    Banner,
  };
}
