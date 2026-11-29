import { authMessages } from "./auth-messages";
import type { Language } from "./language";
import { translate } from "./messages";
type AuthKey = keyof typeof authMessages.tr;
const knownCopy = new Map<string, AuthKey>();
for (const key of Object.keys(authMessages.tr) as AuthKey[]) {
  knownCopy.set(authMessages.tr[key], key);
  knownCopy.set(authMessages.en[key], key);
}
/** Presentation bridge for existing safe Auth messages. Never retries an Auth
 * operation or displays an unknown provider payload/URL/token in English. */
export function presentAuthText(language: Language, text: string): string {
  if (!text) return "";
  const key = knownCopy.get(text);
  if (key) return translate(language, key);
  const cooldown =
    /^Yeni e-posta istemeden önce (\d+) saniye bekle\.$/.exec(text) ??
    /^Wait (\d+) seconds before requesting another email\.$/.exec(text);
  if (cooldown)
    return translate(language, "auth.cooldown", { seconds: cooldown[1]! });
  return language === "tr" ? text : translate(language, "auth.error.generic");
}
