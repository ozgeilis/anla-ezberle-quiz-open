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
/** Calls back once for every reminder whose tap brought the player here. */
export function onReminderOpened(opened: () => void) {
  const seen = new Set<string>();
  const look = (response: Notifications.NotificationResponse | null) => {
    if (!response) return;
    const { request, date } = response.notification;
    const tap = `${request.identifier}:${date}`;
    if (!ids.includes(request.identifier) || seen.has(tap)) return;
    seen.add(tap);
    opened();
  };
  const listener = Notifications.addNotificationResponseReceivedListener(look);
  // The tap that started the app may be older than this listener.
  void Notifications.getLastNotificationResponseAsync()
    .then(look)
    .catch(() => undefined);
  return () => listener.remove();
}
