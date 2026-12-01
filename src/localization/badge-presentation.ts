import type { BadgeDefinition } from "../domain/achievements/catalog";
import type { BadgeState } from "../domain/achievements/evaluate";
import {
  badgePresentation,
  badgeProgressCaption,
} from "../features/achievements/presentation";
import type { Language } from "./language";
import { profileMessages } from "./profile-messages";
import { translate, type MessageKey } from "./messages";
export function badgeCopy(badge: BadgeDefinition, language: Language) {
  const title = `badge.${badge.id}.title`;
  const description = `badge.${badge.id}.description`;
  if (language === "tr")
    return { title: badge.title, description: badge.description };
  if (!(title in profileMessages.en) || !(description in profileMessages.en))
    throw new Error("BADGE_TRANSLATION_MISSING");
  return {
    title: translate(language, title as MessageKey),
    description: translate(language, description as MessageKey),
  };
}
export function localizedBadgeState(badge: BadgeState, language: Language) {
  const state = badgePresentation(badge);
  return { ...state, label: translate(language, `badges.state.${state.tone}`) };
}
export function localizedBadgeProgress(badge: BadgeState, language: Language) {
  return badge.group === "seasonal" && !badge.available
    ? translate(language, "badges.progress.upcoming")
    : badgeProgressCaption(badge);
}
const known = new Map<string, keyof typeof profileMessages.tr>();
for (const key of Object.keys(
  profileMessages.tr,
) as (keyof typeof profileMessages.tr)[]) {
  known.set(profileMessages.tr[key], key);
  known.set(profileMessages.en[key], key);
}
export function presentBadgeText(language: Language, text: string) {
  if (!text) return "";
  const key = known.get(text);
  return key
    ? translate(language, key)
    : language === "tr"
      ? text
      : translate(language, "badges.error");
}
