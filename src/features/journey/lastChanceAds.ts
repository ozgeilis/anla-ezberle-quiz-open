/** The button states the count up front; every ad needs its own tap. */
export const LAST_CHANCE_ADS = 2;
/** A paid-for chance is never held hostage by a missing next ad. */
export const NEXT_AD_WAIT_MS = 10_000;

export type LastChanceOffer = "watch" | "next" | "loading" | "free";
export function lastChanceOffer(input: {
  watched: number;
  /** An ad was opened on this result, finished or not. */
  started: boolean;
  ready: boolean;
  waitedOut: boolean;
}): LastChanceOffer {
  if (input.watched >= LAST_CHANCE_ADS) return "free";
  if (input.ready) return input.watched > 0 ? "next" : "watch";
  return input.started && !input.waitedOut ? "loading" : "free";
}
