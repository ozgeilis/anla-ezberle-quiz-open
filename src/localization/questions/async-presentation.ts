import { questionById } from "../../content/questions";
import type { OnlineMatch, OnlineQuestion } from "../../features/online/types";
import type { Language } from "../language";
import {
  localizeOnlineQuestion,
  localizeQuestion,
  TranslationUnavailable,
} from "./catalog";
/** Project only an explicitly identified, exact v74 server prompt. The answer request remains the original option ID. */
export function localizedMatchQuestion(
  match: OnlineMatch,
  question: OnlineQuestion,
  language: Language,
  allowDraft = false,
) {
  if (language === "tr") return question;
  const canonical =
    match.scope === "bank-v74" ? questionById.get(question.id) : undefined;
  if (!canonical) throw new TranslationUnavailable(question.id);
  return localizeOnlineQuestion(question, canonical, 74, language, allowDraft);
}
/** English explanations require the server's completed/released review, with matching ID, version and key. */
export function localizedMatchReview(
  match: OnlineMatch,
  question: OnlineQuestion,
  index: number,
  language: Language,
  allowDraft = false,
) {
  const revealed = match.review[index];
  if (language === "tr") return revealed;
  if (
    match.state !== "completed" ||
    !revealed ||
    revealed.id !== question.id ||
    revealed.version !== question.version
  )
    throw new TranslationUnavailable(question.id);
  // Also validates the complete original prompt and shuffled option ID/text pairs.
  localizedMatchQuestion(match, question, language, allowDraft);
  const canonical = questionById.get(question.id)!;
  if (
    revealed.correctOptionId !== canonical.correctOptionId ||
    revealed.explanation !== canonical.explanation
  )
    throw new TranslationUnavailable(question.id);
  return {
    ...revealed,
    explanation: localizeQuestion(canonical, language, 74, allowDraft)
      .explanation,
  };
}
