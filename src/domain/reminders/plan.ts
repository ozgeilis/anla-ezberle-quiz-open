import type { FreeActivity } from "../journey/activities";
import { journeyProgress } from "../journey/progress";
import type { GameRecord } from "../game/engine";
import { questDay, questGame } from "../scoring/quests";

export const reminderHours = [9, 13, 20] as const;
export type ReminderHour = (typeof reminderHours)[number];
/** Days after today; the pauses grow and then the phone stays silent. */
const LATER_DAYS = [1, 2, 3, 5, 8, 14] as const;
export const REMINDER_LIMIT = LATER_DAYS.length + 1;
/** A reminder minutes after the app was closed would only annoy. */
const QUIET_MS = 2 * 3_600_000;
export type ReminderMessage =
  | { kind: "streak"; days: number }
  | { kind: "quests" }
  | { kind: "game"; activity: FreeActivity }
  | { kind: "stage"; stage: number }
  | { kind: "round" };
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
  hour,
  now,
}: {
  games: readonly GameRecord[];
  /** Consecutive days up to today, or up to yesterday if today is unplayed. */
  streak: number;
  hour: ReminderHour;
  now: Date;
}): Reminder[] {
  const start = onDay(now, 0, 0).getTime();
  const playedToday = games.some((g) => g.completedAt >= start);
  const { unlocked, finished } = journeyProgress(games);
  const days = playedToday ? LATER_DAYS : [0, ...LATER_DAYS];
  return days
    .map((day) => onDay(now, day, hour))
    .filter((at) => at.getTime() - now.getTime() >= QUIET_MS)
    .map((at, index) => ({
      at,
      ...message(index, at),
    }));

  function message(index: number, at: Date): ReminderMessage {
    // Only the day that would break the streak may mention it.
    const breaks = onDay(now, playedToday ? 1 : 0, hour).getTime();
    if (streak >= 2 && at.getTime() === breaks)
      return { kind: "streak", days: streak };
    switch (index % 4) {
      case 0:
        return { kind: "quests" };
      case 1:
        return { kind: "game", activity: questGame(questDay(at.getTime())) };
      case 2:
        return finished
          ? { kind: "round" }
          : { kind: "stage", stage: unlocked };
      default:
        return { kind: "round" };
    }
  }
}
