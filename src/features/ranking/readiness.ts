import type { LeaderboardResult, RankingPeriod } from "../online/types";
/** Privacy controls are independent; participation never silently enables search. */
export function rankingReadiness(
  self: LeaderboardResult["self"],
  scope: "global" | "friends",
  period: RankingPeriod = "all",
) {
  return {
    username: !!self.username,
    participation: self.optIn,
    visibility: scope === "friends" || self.discoverable,
    // An empty week is normal and needs no checklist.
    verifiedGame: period === "week" || self.games > 0,
  };
}
