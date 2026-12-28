import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import {
  AndroidImportance,
  IosAuthorizationStatus,
  SchedulableTriggerInputTypes,
} from "expo-notifications";
import { REMINDER_LIMIT } from "../../domain/reminders/plan";
import type { ReminderAccess, ReminderText } from "./types";

const CHANNEL = "reminders";
const ids = Array.from(
  { length: REMINDER_LIMIT },
  (_, i) => `daily-reminder-${i + 1}`,
);
export const remindersSupported = true;
export async function reminderAccess(): Promise<ReminderAccess> {
  const p = await Notifications.getPermissionsAsync();
  if (p.granted || p.ios?.status === IosAuthorizationStatus.PROVISIONAL)
    return "granted";
  return p.canAskAgain ? "undetermined" : "denied";
}
/** Android 13+ shows its question only once a channel exists. */
export async function askReminderAccess(channel: string) {
  await createChannel(channel);
  await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true },
  });
  return reminderAccess();
}
async function createChannel(name: string) {
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name,
      importance: AndroidImportance.DEFAULT,
    });
}
/** Replaces the whole list; an empty one switches reminders off. */
export async function replaceReminders(
  reminders: readonly ReminderText[],
  channel: string,
) {
  await Promise.all(
    ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)),
  );
  if (!reminders.length) return;
  await createChannel(channel);
  for (const [i, { at, title, body }] of reminders.entries())
    await Notifications.scheduleNotificationAsync({
      identifier: ids[i],
      content: { title, body, sound: true },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: CHANNEL,
      },
    });
}
/** Whoever is back in the game needs no old reminder in the tray. */
export async function clearShownReminders() {
  await Promise.all(
    ids.map((id) => Notifications.dismissNotificationAsync(id)),
  );
}
