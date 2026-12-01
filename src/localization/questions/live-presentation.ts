import { questionById } from "../../content/questions";
import type { LiveRoom, LiveReview } from "../../features/live/types";
import type { OnlineQuestion } from "../../features/online/types";
import type { Language } from "../language";
import {
  localizeOnlineQuestion,
  localizeQuestion,
  TranslationUnavailable,
} from "./catalog";

/** The room's stored dataset and exact original prompt identify the presentation. */
export function localizedLiveQuestion(
  room: LiveRoom,
  question: OnlineQuestion,
  language: Language,
  allowDraft = false,
) {
  if (language === "tr") return question;
  const canonical =
    room.contentScope === "bank-v74"
      ? questionById.get(question.id)
      : undefined;
  if (!canonical) throw new TranslationUnavailable(question.id);
  return localizeOnlineQuestion(question, canonical, 74, language, allowDraft);
}

/** Only project an already released review, never synthesize a hidden answer key. */
export function localizedLiveReview(
  room: LiveRoom,
  question: OnlineQuestion,
  review: LiveReview,
  language: Language,
  allowDraft = false,
) {
  if (room.pacingVersion === 1 && room.state !== "completed")
    throw new TranslationUnavailable(question.id);
  if (language === "tr") return review;
  const currentReveal =
    room.state === "playing" &&
    room.phase === "reveal" &&
    question === room.question &&
    review === room.review;
  const historicalReveal =
    room.state === "completed" &&
    room.history.some((item) => item === review && item.question === question);
  if (!currentReveal && !historicalReveal)
    throw new TranslationUnavailable(question.id);
  localizedLiveQuestion(room, question, language, allowDraft);
  const canonical = questionById.get(question.id)!;
  if (
    review.correctOptionId !== canonical.correctOptionId ||
    review.explanation !== canonical.explanation
  )
    throw new TranslationUnavailable(question.id);
  return {
    ...review,
    explanation: localizeQuestion(canonical, language, 74, allowDraft)
      .explanation,
  };
}
