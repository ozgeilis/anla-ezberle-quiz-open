/** One tap starts both; the card says the number before it is accepted. */
export const LAST_CHANCE_ADS = 2;

export type LastChanceOffer = "watch" | "loading" | "free";
export function lastChanceOffer(input: {
  watched: number;
  /** An ad was opened on this result, finished or not. */
  started: boolean;
  ready: boolean;
  /** The next ad took too long, or its request already failed. */
  waitedOut: boolean;
}): LastChanceOffer {
  if (input.watched >= LAST_CHANCE_ADS) return "free";
  if (input.ready) return "watch";
  return input.started && !input.waitedOut ? "loading" : "free";
}
