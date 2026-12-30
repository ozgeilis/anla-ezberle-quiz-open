import { eventIndex } from "../ramadan/event";
import type { FreeActivity } from "../journey/activities";
import { stagesToChest } from "../journey/chests";
import { journeyProgress } from "../journey/progress";
import type { GameRecord } from "../game/engine";
import { questDay, questGame } from "../scoring/quests";

/** In the evening, when most people have time for a round. */
export const REMINDER_HOUR = 20;
/** After iftar, for the question of the day in Ramadan. */
export const RAMADAN_HOUR = 21;
/** Days after today; the pauses grow and then the phone stays silent. */
const LATER_DAYS = [1, 2, 3, 5, 8, 14, 21, 30] as const;
/** In Ramadan every evening of the first week away has its own question. */
const RAMADAN_DAYS = [1, 2, 3, 4, 5, 6, 7];
export const REMINDER_LIMIT = new Set([0, ...LATER_DAYS, ...RAMADAN_DAYS]).size;
/** A reminder minutes after the app was closed would only annoy. */
const QUIET_MS = 2 * 3_600_000;
const CHEST_NEAR = 3;
export type ReminderMessage =
  | { kind: "streak"; days: number }
  | { kind: "quests" }
  | { kind: "game"; activity: FreeActivity }
  | { kind: "stage"; stage: number }
  /** Only when the chest is close enough for a day or two. */
  | { kind: "chest"; left: number }
  /** An earned chest was left closed. */
  | { kind: "chestReady" }
  | { kind: "round" }
  | { kind: "ramadan" };
export type Reminder = { at: Date } & ReminderMessage;

const onDay = (now: Date, days: number, hour: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour);

/**
 * Every reminder is planned on the phone from its own rounds. The list is
 * replaced each time the app is used, so it only ever speaks to a player who
 * has not been back.
 */
export function planReminders({
  games,
  streak,
  chestWaiting = false,
  now,
}: {
  games: readonly GameRecord[];
  /** Consecutive days up to today, or up to yesterday if today is unplayed. */
  streak: number;
  /** An earned journey chest is still closed. */
  chestWaiting?: boolean;
  now: Date;
}): Reminder[] {
  const start = onDay(now, 0, 0).getTime();
  const playedToday = games.some((g) => g.completedAt >= start);
  const { unlocked, finished } = journeyProgress(games);
  const left = stagesToChest({ unlocked });
  // Today's question has been offered already: the app is open right now.
  const ramadan = (day: number) =>
    day > 0 && eventIndex(onDay(now, day, RAMADAN_HOUR)) >= 0;
  const days = new Set([
    ...(playedToday ? [] : [0]),
    ...LATER_DAYS,
    ...RAMADAN_DAYS.filter(ramadan),
  ]);
  return [...days]
    .sort((a, b) => a - b)
    .map((day) => onDay(now, day, ramadan(day) ? RAMADAN_HOUR : REMINDER_HOUR))
    .filter((at) => at.getTime() - now.getTime() >= QUIET_MS)
    .map((at, index) => ({
      at,
      ...message(index, at),
    }));

  function message(index: number, at: Date): ReminderMessage {
    // Only the day that would break the streak may mention it.
    const breaks = onDay(now, playedToday ? 1 : 0, REMINDER_HOUR).getTime();
    if (streak >= 2 && onDay(at, 0, REMINDER_HOUR).getTime() === breaks)
      return { kind: "streak", days: streak };
    if (at.getHours() === RAMADAN_HOUR) return { kind: "ramadan" };
    switch (index % 4) {
      case 0:
        return chestWaiting && !index
          ? { kind: "chestReady" }
          : { kind: "quests" };
      case 1:
        return { kind: "game", activity: questGame(questDay(at.getTime())) };
      case 2:
        return finished
          ? { kind: "round" }
          : left <= CHEST_NEAR
            ? { kind: "chest", left }
            : { kind: "stage", stage: unlocked };
      default:
        return { kind: "round" };
    }
  }
}
