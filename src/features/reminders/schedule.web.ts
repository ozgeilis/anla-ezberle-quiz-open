import type { ReminderAccess, ReminderText } from "./types";

/** A browser cannot plan a notification for tomorrow. */
export const remindersSupported = false;
export async function reminderAccess(): Promise<ReminderAccess> {
  return "denied";
}
export async function askReminderAccess(_channel: string) {
  return reminderAccess();
}
export async function replaceReminders(
  _reminders: readonly ReminderText[],
  _channel: string,
) {}
export async function clearShownReminders() {}
export function onReminderOpened(_opened: () => void) {
  return () => {};
}
