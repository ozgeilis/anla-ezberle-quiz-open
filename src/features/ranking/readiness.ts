import type { LeaderboardResult } from "../online/types";
/** Privacy controls are independent; participation never silently enables search. */
export function rankingReadiness(
  self: LeaderboardResult["self"],
  scope: "global" | "friends",
) {
  return {
    username: !!self.username,
    participation: self.optIn,
    visibility: scope === "friends" || self.discoverable,
    verifiedGame: self.games > 0,
  };
}
