export const AD_PREFERENCES_KEY = "@anla-ezberle-quiz/ads/v1";
export const AD_INTERVAL_MS = 5 * 60_000;
/** Every saved round counts: stages, daily and quick games alike. */
export const ROUNDS_PER_INTERSTITIAL = 3;
export interface AdPreferences {
  // Historical test preference retained for storage compatibility, not consent.
  testAdsAllowed: boolean;
  lastPresentedAt: number;
  consumedResults: string[];
}
export const defaultAdPreferences: AdPreferences = {
  testAdsAllowed: false,
  lastPresentedAt: 0,
  consumedResults: [],
};
export function parseAdPreferences(raw: string | null): AdPreferences {
  if (!raw) return { ...defaultAdPreferences, consumedResults: [] };
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object")
    throw Error("Invalid ad preferences");
  const v = value as Record<string, unknown>;
  // A historical adultConfirmed value is ignored: age is unknown, so every
  // request stays non-personalized with a G content rating for all users.
  return {
    testAdsAllowed: v.testAdsAllowed === true,
    lastPresentedAt:
      typeof v.lastPresentedAt === "number" &&
      Number.isFinite(v.lastPresentedAt) &&
      v.lastPresentedAt >= 0
        ? v.lastPresentedAt
        : 0,
    consumedResults: Array.isArray(v.consumedResults)
      ? v.consumedResults
          .filter((id): id is string => typeof id === "string")
          .slice(-100)
      : [],
  };
}
/**
 * Request an interstitial only when the next completed round can show it.
 * Production iOS/Android show on every third saved round. Avoid requesting
 * a creative before a round that can never reach the ad placement.
 */
export function nextRoundMayShowInterstitial(
  platform: string,
  roundEndPlacement: boolean,
  completedRounds: number,
) {
  if (platform === "ios" || roundEndPlacement)
    return (completedRounds + 1) % ROUNDS_PER_INTERSTITIAL === 0;
  return completedRounds + 1 >= 3;
}
export function canOfferInterstitial(input: {
  platform?: string;
  roundEndPlacement?: boolean;
  trigger?: "results-exit" | "round-complete";
  completedRounds: number;
  resultId: string;
  saved: boolean;
  ready: boolean;
  foreground: boolean;
  path: string;
  playing: boolean;
  busy: boolean;
  preferences: AdPreferences;
  now: number;
  monotonicElapsedMs: number;
}) {
  const p = input.preferences;
  return (
    input.completedRounds >= 1 &&
    input.saved &&
    input.ready &&
    input.foreground &&
    (input.platform === "ios" || input.roundEndPlacement
      ? input.trigger === "round-complete" && input.path === "/quiz"
      : input.trigger !== "round-complete" && input.path === "/results") &&
    !input.playing &&
    !input.busy &&
    !p.consumedResults.includes(input.resultId) &&
    (input.platform === "ios" || input.roundEndPlacement
      ? input.completedRounds % ROUNDS_PER_INTERSTITIAL === 0
      : input.completedRounds >= 3 &&
        input.monotonicElapsedMs >= AD_INTERVAL_MS &&
        (p.lastPresentedAt === 0 ||
          input.now - p.lastPresentedAt >= AD_INTERVAL_MS))
  );
}
