import { deletionMessages } from "./deletion-messages";
import { presentAuthText } from "./auth-presentation";
import { translate } from "./messages";
import type { Language } from "./language";
const confirmationWords = {
  tr: "SİL",
  en: "DELETE",
  az: "SİL",
  ar: "DELETE",
} as const;
/** Exact UI confirmation; never used as the server's identity proof. */
export function deletionConfirmationWord(language: Language) {
  return confirmationWords[language];
}
type Key = keyof typeof deletionMessages.tr;
const known = new Map<string, Key>();
for (const key of Object.keys(deletionMessages.tr) as Key[]) {
  known.set(deletionMessages.tr[key], key);
  known.set(deletionMessages.en[key], key);
}
export function presentDeletionText(language: Language, text: string) {
  if (!text) return "";
  const key = known.get(text);
  return key ? translate(language, key) : presentAuthText(language, text);
}
