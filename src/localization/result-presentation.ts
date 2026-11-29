import { resultPresentation } from "../features/results/presentation";
import { playerTitle } from "../domain/scoring/progress";
import type { Language } from "./language";
import { translate } from "./messages";
import { resultMessages } from "./result-messages";
/** All numeric, visual and animation fields come from the original presentation. */
export function localizedResultPresentation(
  correct: number,
  total: number,
  language: Language,
) {
  const original = resultPresentation(correct, total);
  return {
    ...original,
    title: translate(language, `result.${original.tier}.title`),
    message: translate(language, `result.${original.tier}.message`),
    advice: translate(language, `result.${original.tier}.advice`),
    label: translate(language, `result.${original.tier}.label`),
  };
}
const known = new Map<string, keyof typeof resultMessages.tr>();
for (const key of Object.keys(
  resultMessages.tr,
) as (keyof typeof resultMessages.tr)[]) {
  known.set(resultMessages.tr[key], key);
  known.set(resultMessages.en[key], key);
}
export function presentResultText(language: Language, text: string) {
  const key = known.get(text);
  return key
    ? translate(language, key)
    : language === "tr"
      ? text
      : translate(language, "language.unavailable");
}
export function localizedPlayerTitle(level: number, language: Language) {
  return presentResultText(language, playerTitle(level));
}
