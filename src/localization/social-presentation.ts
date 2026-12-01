import { playerMessages } from "./player-messages";
import { onlineViewMessages } from "./online-view-messages";
import type {
  DirectChallenge,
  PlayerNotification,
} from "../features/online/types";
import {
  challengeStatus,
  notificationCopy,
  notificationTime,
} from "../features/online/notifications";
import { socialMessages } from "./social-messages";
import { onlineErrorMessages } from "./online-error-messages";
import type { Language } from "./language";
import { formatLocale } from "./language";
import { translate, type MessageKey } from "./messages";
const known = new Map<string, MessageKey>();
for (const table of [
  socialMessages,
  onlineErrorMessages,
  onlineViewMessages,
  playerMessages,
])
  for (const key of Object.keys(table.tr)) {
    const k = key as keyof typeof table.tr;
    known.set(table.tr[k], key as MessageKey);
    known.set(table.en[k], key as MessageKey);
  }
export function presentSocialText(language: Language, text: string) {
  if (!text) return "";
  const count = text.match(/^(\d+) oyuncu bulundu\.$/);
  if (count)
    return translate(language, "players.search.count", {
      count: Number(count[1]),
    });
  const key = known.get(text);
  return key
    ? translate(language, key)
    : language === "tr"
      ? text
      : translate(language, "online.error.generic");
}
export function notificationCopyFor(
  kind: PlayerNotification["kind"],
  language: Language,
) {
  return {
    ...notificationCopy[kind],
    title: translate(language, `inbox.copy.${kind}.title`),
    summary: translate(language, `inbox.copy.${kind}.summary`),
  };
}
export function localizedChallengeStatus(
  challenge: DirectChallenge,
  language: Language,
  now = Date.now(),
) {
  const status = challengeStatus(challenge, now);
  return { ...status, title: presentSocialText(language, status.title) };
}
export function localizedNotificationTime(
  value: string,
  language: Language,
  now = Date.now(),
) {
  if (language === "tr") return notificationTime(value, now);
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return translate(language, "inbox.time.none");
  const minutes = Math.floor(Math.max(0, now - time) / 60000);
  if (minutes < 1) return translate(language, "inbox.time.now");
  if (minutes < 60)
    return translate(language, "inbox.time.minutes", { count: minutes });
  if (minutes < 1440)
    return translate(language, "inbox.time.hours", {
      count: Math.floor(minutes / 60),
    });
  if (minutes < 10080)
    return translate(language, "inbox.time.days", {
      count: Math.floor(minutes / 1440),
    });
  return new Date(time).toLocaleDateString(formatLocale[language], {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Istanbul",
  });
}
