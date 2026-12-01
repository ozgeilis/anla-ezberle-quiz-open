import { notificationMessages } from "./notification-messages";
import type { Language } from "./language";
import { translate } from "./messages";
type Key = keyof typeof notificationMessages.tr;
const known = new Map<string, Key>();
for (const key of Object.keys(notificationMessages.tr) as Key[]) {
  known.set(notificationMessages.tr[key], key);
  known.set(notificationMessages.en[key], key);
}
export function presentNotificationText(language: Language, text: string) {
  if (!text) return "";
  const key = known.get(text);
  return key
    ? translate(language, key)
    : language === "tr"
      ? text
      : translate(language, "notifications.error.generic");
}
