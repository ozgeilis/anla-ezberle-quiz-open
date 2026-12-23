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
/** Fifty XP for each day on which all three goals were met. */
export function questBonus(games: readonly GameRecord[]) {
  // Without a home game the day cannot be complete; most days end here.
  const days = new Set(
    games.filter((g) => g.activity).map((g) => questDay(g.completedAt)),
  );
  let xp = 0;
  for (const day of days)
    if (questsDone(dailyQuests(games, day))) xp += QUEST_BONUS_XP;
  return xp;
}
