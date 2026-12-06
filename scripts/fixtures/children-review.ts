// Node-only editorial integrity check. Never imported by the mobile runtime.
import { createHash } from "node:crypto";
import {
  childQuestionPlayable,
  type ChildQuestion,
} from "../../src/content/children/model";
export interface ChildReviewEntry {
  id: string;
  source: string;
  translation: string;
  age: string;
  contentSha256: string;
}
export function childReviewFingerprint(q: ChildQuestion) {
  const { id, topic, optionIds, correctOptionId, correct, text, sources } = q;
  return createHash("sha256")
    .update(
      JSON.stringify({
        id,
        topic,
        optionIds,
        correctOptionId,
        correct,
        text,
        sources,
      }),
    )
    .digest("hex");
}
export function checkChildReviewEvidence(
  questions: readonly ChildQuestion[],
  reviews: readonly ChildReviewEntry[],
) {
  const errors: string[] = [];
  const entries = new Map(reviews.map((r) => [r.id, r]));
  if (entries.size !== reviews.length) errors.push("duplicate review ID");
  for (const q of questions.filter(childQuestionPlayable)) {
    const entry = entries.get(q.id);
    if (!entry?.source || !entry.translation || !entry.age)
      errors.push(`${q.id}: missing editorial evidence`);
    if (entry?.contentSha256 !== childReviewFingerprint(q))
      errors.push(`${q.id}: reviewed content changed; compare again`);
  }
  for (const id of entries.keys())
    if (!questions.some((q) => q.id === id && childQuestionPlayable(q)))
      errors.push(`${id}: orphan review`);
  return errors;
}
