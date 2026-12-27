import type { CategoryId, Difficulty, Question } from "../questions/model";
import rows from "./added-v1.json";

interface LocalText {
  question: string;
  explanation: string;
  options: readonly string[];
}
/** Written for players anywhere, to take the place of retired questions. */
export interface AddedQuestion extends Question {
  readonly locales: { en: LocalText; az: LocalText };
}
const local = ([question, explanation, ...options]: string[]): LocalText => ({
  question: question!,
  explanation: explanation!,
  options,
});
export const addedQuestions: readonly AddedQuestion[] = rows.map((row) => {
  const { question, explanation, options } = local(row.tr);
  return {
    id: row.id,
    version: 1,
    categoryId: row.category as CategoryId,
    difficulty: row.level as Difficulty,
    question,
    options: options.map((text, i) => ({
      id: `o${i + 1}`,
      text,
    })) as unknown as Question["options"],
    correctOptionId: `o${row.correct + 1}`,
    explanation,
    locales: { en: local(row.en), az: local(row.az) },
    sources: [
      {
        title: "TDV İslâm Ansiklopedisi",
        publisher: "Türkiye Diyanet Vakfı",
        url: "https://islamansiklopedisi.org.tr",
        locator: "",
        supports: "",
        checkStatus: "unverified",
      },
    ],
    // Awaiting the owner's editorial review; not independently approved.
    reviewStatus: "draft",
    reviewNotes: "",
    updatedAt: "2026-12-26",
    conceptGroup: row.id,
  };
});
export const addedById: ReadonlyMap<string, AddedQuestion> = new Map(
  addedQuestions.map((q) => [q.id, q]),
);
