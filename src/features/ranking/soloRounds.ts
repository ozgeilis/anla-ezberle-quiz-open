import { stats, type GameRecord } from "../../domain/game/engine";
import {
  EXTRA_QUEST_NUMBER,
  extraQuestDays,
  questDays,
  QUEST_BONUS_XP,
} from "../../domain/scoring/quests";
import { creditedRounds } from "../../domain/scoring/rewards";

/** [id, XP, finished at]. No answers, questions or topics leave the phone. */
export type SoloRound = [id: string, xp: number, completedAt: number];
/** Fits the server's 4 KB request limit with the longest usual round IDs. */
export const SYNC_BATCH = 40;

/** The same XP the player sees, split into rounds the server can add once. */
export function soloRounds(games: readonly GameRecord[]): SoloRound[] {
  return [
    ...creditedRounds(games).map((g): SoloRound => [
      g.id,
      stats(g).correct * 10,
      g.completedAt,
    ]),
    ...questDays(games).map(({ day, completedAt }): SoloRound => [
      `quest-${day}`,
      QUEST_BONUS_XP,
      completedAt,
    ]),
    ...extraQuestDays(games).map(({ day, completedAt }): SoloRound => [
      `quest-${EXTRA_QUEST_NUMBER + day}`,
      QUEST_BONUS_XP,
      completedAt,
    ]),
  ];
}
/** Newest first: this week's points arrive even if the sync is interrupted. */
export function pendingBatches(
  games: readonly GameRecord[],
  synced: ReadonlySet<string>,
) {
  const rounds = soloRounds(games)
    .filter(([id]) => !synced.has(id))
    .sort((a, b) => b[2] - a[2]);
  const batches: SoloRound[][] = [];
  for (let i = 0; i < rounds.length; i += SYNC_BATCH)
    batches.push(rounds.slice(i, i + SYNC_BATCH));
  return batches;
}
