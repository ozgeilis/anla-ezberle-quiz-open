import type { ComponentType } from "react";
export interface ConsentResult {
  allowed: boolean;
  privacyOptionsRequired: boolean;
}
export interface PrivacyOptionsResult extends ConsentResult {
  formPresented: boolean;
}
export interface BannerProps {
  width: number;
  onLoaded: () => void;
  onFailed: () => void;
}
export interface FullscreenAd {
  load(): void;
  show(): Promise<boolean>;
  dispose(): void;
}
export interface AdsRuntime {
  consent(interactive: boolean): Promise<ConsentResult>;
  privacyOptions(): Promise<PrivacyOptionsResult>;
  initialize(): Promise<void>;
  interstitial(
    onReady: (ready: boolean) => void,
    canLoad?: () => boolean,
    wantsAd?: () => boolean,
  ): FullscreenAd;
  /** User-initiated only; show() resolves true once the reward is earned. */
  rewarded(
    onReady: (ready: boolean) => void,
    onFailed?: () => void,
  ): FullscreenAd;
  Banner: ComponentType<BannerProps>;
}
