import { freeActivities, type FreeActivity } from "../journey/activities";
import { journeyGameStars } from "../journey/progress";
import { stats, type GameRecord } from "../game/engine";

/** Three small goals a day; nothing extra is stored, rounds are the proof. */
export const QUEST_BONUS_XP = 50;
const DAY = 86_400_000;
/** Same day boundary as the daily quiz: Istanbul, UTC+3 all year. */
export const questDay = (time: number) =>
  Math.floor((time + 3 * 3_600_000) / DAY);
export interface Quest {
  id: "stage" | "game" | "correct";
  activity?: FreeActivity;
  value: number;
  target: number;
}
/** Every game gets its turn before one comes back. */
export const questGame = (day: number): FreeActivity =>
  freeActivities[day % freeActivities.length]!;
export function dailyQuests(
  games: readonly GameRecord[],
  day: number,
): Quest[] {
  const today = games.filter((g) => questDay(g.completedAt) === day);
  const correct = (list: readonly GameRecord[]) =>
    list.reduce((sum, g) => sum + stats(g).correct, 0);
  const activity = questGame(day);
  const goals: Quest[] = [
    {
      id: "stage",
      value: today.filter((g) => g.journey && journeyGameStars(g) > 0).length,
      target: 1,
    },
    {
      id: "game",
      activity,
      value: correct(today.filter((g) => g.activity === activity)),
      target: 7,
    },
    { id: "correct", value: correct(today), target: 20 },
  ];
  return goals.map((q) => ({ ...q, value: Math.min(q.value, q.target) }));
}
export const questsDone = (quests: readonly Quest[]) =>
  quests.every((q) => q.value >= q.target);
/** Days on which all three goals were met, with the last round of each. */
export function questDays(games: readonly GameRecord[]) {
  // Without a home game the day cannot be complete; most days end here.
  const days = new Set(
    games.filter((g) => g.activity).map((g) => questDay(g.completedAt)),
  );
  return [...days]
    .filter((day) => questsDone(dailyQuests(games, day)))
    .map((day) => ({
      day,
      completedAt: games.reduce(
        (last, g) =>
          questDay(g.completedAt) === day
            ? Math.max(last, g.completedAt)
            : last,
        0,
      ),
    }));
}
/** Fifty XP for each day on which all three goals were met. */
export const questBonus = (games: readonly GameRecord[]) =>
  questDays(games).length * QUEST_BONUS_XP;
/** One more goal a day for those who open it: another game than the quest's. */
export const EXTRA_QUEST_TARGET = 6;
export const extraQuestGame = (day: number) => questGame(day + 2);
/** Days on which the extra quest was met, with the round that met it. */
export function extraQuestDays(games: readonly GameRecord[]) {
  const days = new Map<number, number>();
  for (const g of games) {
    if (!g.extraQuest || stats(g).correct < EXTRA_QUEST_TARGET) continue;
    const day = questDay(g.completedAt);
    if (!days.has(day)) days.set(day, g.completedAt);
  }
  return [...days].map(([day, completedAt]) => ({ day, completedAt }));
}
/** The server knows quests by a five-digit number; extra ones start here. */
export const EXTRA_QUEST_NUMBER = 50_000;
/** Every quest reward of the player, in XP. */
export const questXp = (games: readonly GameRecord[]) =>
  questBonus(games) + extraQuestDays(games).length * QUEST_BONUS_XP;
