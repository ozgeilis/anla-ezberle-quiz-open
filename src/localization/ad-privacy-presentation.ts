import { adPrivacyMessages } from "./ad-privacy-messages";
import type { Language } from "./language";
import { translate } from "./messages";
type Key = keyof typeof adPrivacyMessages.tr;
const known = new Map<string, Key>();
for (const key of Object.keys(adPrivacyMessages.tr) as Key[]) {
  known.set(adPrivacyMessages.tr[key], key);
  known.set(adPrivacyMessages.en[key], key);
}
/** No SDK invocation, no effect dependencies, no change to consent decisions. */
export function presentAdPrivacyText(language: Language, text: string) {
  if (!text) return "";
  const key = known.get(text);
  return key
    ? translate(language, key)
    : language === "tr"
      ? text
      : translate(language, "ads.error.generic");
}
