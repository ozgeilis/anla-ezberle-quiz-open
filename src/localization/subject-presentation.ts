import { catalogueMessages } from "./catalogue-messages";
import type { Language } from "./language";
import { translate } from "./messages";
type Key = keyof typeof catalogueMessages.tr;
const labels = new Map<string, Key>();
for (const key of Object.keys(catalogueMessages.tr) as Key[])
  if (key.endsWith(".title") || key.startsWith("topic.")) {
    labels.set(catalogueMessages.tr[key], key);
    labels.set(catalogueMessages.en[key], key);
  }
/** Only use for canonical subject labels, never player-entered names. */
export function localizedSubjectTitle(language: Language, label: string) {
  const key = labels.get(label);
  return key
    ? translate(language, key)
    : language === "tr"
      ? label
      : translate(language, "profile.stats.otherSubject");
}
