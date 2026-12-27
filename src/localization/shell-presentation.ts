import { shellMessages } from "./shell-messages";
import type { Language } from "./language";
import { translate } from "./messages";
/** Map known domain notices at display time, without changing stored errors or subscriptions. */
export function presentShellText(language: Language, text: string) {
  if (!text || language === "tr") return text;
  for (const key of Object.keys(shellMessages.tr)) {
    const id = key as keyof typeof shellMessages.tr;
    if (text === shellMessages.tr[id] || text === shellMessages.en[id])
      return translate(language, id);
  }
  if (
    text === translate("tr", "language.unavailable") ||
    text === translate("en", "language.unavailable")
  )
    return translate(language, "language.unavailable");
  return translate(language, "shell.storage.generic");
}
