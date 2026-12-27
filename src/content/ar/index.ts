import type { Question } from "../questions/model";
import bank from "./bank.json";
import easy from "./easy.json";
import journey from "./journey.json";

/**
 * ID, question, the four options in the source's own order, explanation.
 * Questions that ask what an Arabic word means would give their answer away in
 * Arabic, so those ask for the same answer in another way.
 */
type Row = string[];
export interface ArabicText {
  question: string;
  options: readonly string[];
  explanation: string;
}
const rows: readonly (readonly Row[])[] = [easy, journey, bank];
const texts = new Map<string, ArabicText>();
for (const row of rows.flat())
  texts.set(row[0]!, {
    question: row[1]!,
    options: row.slice(2, 6),
    explanation: row[6]!,
  });
export const arabicTexts: ReadonlyMap<string, ArabicText> = texts;
export const arabicText = (id: string): ArabicText | undefined => texts.get(id);
/** Rounds in Arabic draw only from what has been translated. */
export const inArabic = (q: Pick<Question, "id">) => texts.has(q.id);
