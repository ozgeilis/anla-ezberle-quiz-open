import type { CategoryId, Question } from "../questions/model";
import { isRetired } from "../retired";
import rows from "./easy-v1.json";

/** Short, everyday questions kept outside the 3,000-question bank. */
export interface EasyQuestion extends Question {
  readonly en: {
    question: string;
    explanation: string;
    options: readonly string[];
  };
}
const option = (text: string, i: number) => ({ id: `o${i + 1}`, text });
/** Every row ever released, so saved games keep their questions. */
const released: readonly EasyQuestion[] = rows.map((row) => {
  const [question, explanation, ...options] = row.tr as string[];
  const [enQuestion, enExplanation, ...enOptions] = row.en as string[];
  return {
    id: row.id,
    version: 1,
    categoryId: row.category as CategoryId,
    difficulty: "easy",
    question: question!,
    options: options.map(option) as unknown as Question["options"],
    correctOptionId: `o${row.correct + 1}`,
    explanation: explanation!,
    en: {
      question: enQuestion!,
      explanation: enExplanation!,
      options: enOptions,
    },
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
    updatedAt: "2026-12-23",
    conceptGroup: row.concept!,
  };
});
export const easyById: ReadonlyMap<string, EasyQuestion> = new Map(
  released.map((q) => [q.id, q]),
);
export const easyQuestions: readonly EasyQuestion[] = released.filter(
  (q) => !isRetired(q.id),
);
export const isEasyQuestion = (id: string) => id.startsWith("ez-");
const joined = new WeakMap<readonly Question[], readonly Question[]>();
/** One stable array per bank, so pools derived from it stay cached. */
export function withEasyQuestions(bank: readonly Question[]) {
  let all = joined.get(bank);
  if (!all) joined.set(bank, (all = [...easyQuestions, ...bank]));
  return all;
}
