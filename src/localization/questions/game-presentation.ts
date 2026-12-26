import { journeyQuestion } from "../../content/puzzles/lookup";
import {
  gameQuestion,
  type GameContent,
} from "../../content/questions/registry";
import type { Language } from "../language";
import { localizeQuestion, TranslationUnavailable } from "./catalog";
/** A view of an immutable game; grading keeps using the original registry. */
export function localizedGameQuestion(
  game: GameContent,
  id: string,
  language: Language,
  allowDraft = false,
) {
  const original = gameQuestion(game, id);
  if (language === "tr") return original;
  // An identical ID in an older bank is not evidence of identical content.
  const canonical = game.bankVersion === 74 ? journeyQuestion(id) : undefined;
  const order = game.optionOrders?.[id];
  if (!original || !canonical || !order) throw new TranslationUnavailable(id);
  const translated = localizeQuestion(
    canonical,
    language,
    game.bankVersion,
    allowDraft,
  );
  return {
    ...original,
    text: translated.question,
    options: order.map(
      (optionId) =>
        translated.options.find((option) => option.id === optionId)!.text,
    ),
    explanation: translated.explanation,
  };
}
