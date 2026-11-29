import { preferenceMessages } from "./preference-messages";
import type { Language } from "./language";
import { translate } from "./messages";
type PreferenceKey = keyof typeof preferenceMessages.tr;
const known = new Map<string, PreferenceKey>();
for (const key of Object.keys(preferenceMessages.tr) as PreferenceKey[]) {
  known.set(preferenceMessages.tr[key], key);
  known.set(preferenceMessages.en[key], key);
}
export function presentPreferenceText(language: Language, text: string) {
  if (!text) return "";
  const key = known.get(text);
  return key
    ? translate(language, key)
    : language === "tr"
      ? text
      : translate(language, "preferences.error");
}
