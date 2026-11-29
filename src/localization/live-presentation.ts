import { learningTopicsV1 } from "../content/questions/learning-topics-v1";
import { gameStages } from "../domain/game/stages";
import { badgeCatalog } from "../domain/achievements/catalog";
import { badgeCopy } from "./badge-presentation";
import type { Language } from "./language";
import { liveMessages } from "./live-messages";
import { translate } from "./messages";
import { presentSocialText } from "./social-presentation";
import { localizedSubjectTitle } from "./subject-presentation";
const notices = new Map<string, keyof typeof liveMessages.tr>();
for (const key of Object.keys(
  liveMessages.tr,
) as (keyof typeof liveMessages.tr)[]) {
  notices.set(liveMessages.tr[key], key);
  notices.set(liveMessages.en[key], key);
}
/** Translate stored notices on display; never alter live state, subscriptions or requests. */
export function presentLiveText(language: Language, text: string) {
  if (!text || language === "tr") return text;
  const key = notices.get(text);
  return key ? translate(language, key) : presentSocialText(language, text);
}
export function liveLevelTitle(id: string, language: Language) {
  if (id === "easy" || id === "medium" || id === "hard")
    return translate(language, `difficulty.${id}`);
  const stage = gameStages.find((entry) => entry.id === id);
  return stage ? translate(language, `stage.${stage.id}`) : id;
}
export function liveTopicTitle(id: string, language: Language) {
  if (id === "mixed") return translate(language, "category.mixed");
  const topic = learningTopicsV1.find((entry) => entry.id === id);
  return topic ? localizedSubjectTitle(language, topic.title) : id;
}
export function liveBadgeTitle(id: string, language: Language) {
  const badge = badgeCatalog.find((entry) => entry.id === id);
  return badge ? badgeCopy(badge, language).title : id;
}
