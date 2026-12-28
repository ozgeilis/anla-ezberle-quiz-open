import { reminderHours, type ReminderHour } from "./plan";

export const REMINDER_STORAGE_KEY =
  "@anla-ezberle-quiz/preferences/reminders/v1";
/** Asked twice at most, a week apart; afterwards only Settings offers it. */
const ASK_LIMIT = 2;
const ASK_AGAIN_MS = 7 * 86_400_000;
export interface ReminderPreferences {
  version: 1;
  enabled: boolean;
  hour: ReminderHour;
  /** How often the player has answered the question on the result screen. */
  answers: number;
  answeredAt: number;
}
export const defaultReminderPreferences: ReminderPreferences = {
  version: 1,
  enabled: false,
  hour: 20,
  answers: 0,
  answeredAt: 0,
};
export function parseReminderPreferences(
  raw: string | null,
): ReminderPreferences {
  if (raw === null) return defaultReminderPreferences;
  try {
    const p = JSON.parse(raw) as Partial<ReminderPreferences> | null;
    if (
      p?.version === 1 &&
      typeof p.enabled === "boolean" &&
      reminderHours.some((hour) => hour === p.hour) &&
      Number.isInteger(p.answers) &&
      Number.isFinite(p.answeredAt)
    )
      return p as ReminderPreferences;
  } catch {
    // Unreadable settings never switch reminders on.
  }
  return { ...defaultReminderPreferences, answers: ASK_LIMIT };
}
export const mayAskForReminders = (p: ReminderPreferences, now: number) =>
  !p.enabled &&
  p.answers < ASK_LIMIT &&
  (p.answers === 0 || now - p.answeredAt >= ASK_AGAIN_MS);
export const answered = (
  p: ReminderPreferences,
  enabled: boolean,
  now: number,
): ReminderPreferences => ({
  ...p,
  enabled,
  answers: p.answers + 1,
  answeredAt: now,
});
