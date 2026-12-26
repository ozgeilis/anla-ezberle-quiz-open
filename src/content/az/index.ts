import { addedById } from "../added";
import type { Question } from "../questions/model";
import bank from "./bank.json";
import easy from "./easy.json";
import journey from "./journey.json";

/** ID, question, the four options in the source's own order, explanation. */
type Row = string[];
export interface AzerbaijaniText {
  question: string;
  options: readonly string[];
  explanation: string;
}
const rows: readonly (readonly Row[])[] = [easy, journey, bank as Row[]];
const texts = new Map<string, AzerbaijaniText>();
for (const row of rows.flat())
  texts.set(row[0]!, {
    question: row[1]!,
    options: row.slice(2, 6),
    explanation: row[6]!,
  });
export const azerbaijaniTexts: ReadonlyMap<string, AzerbaijaniText> = texts;
export const azerbaijaniText = (id: string): AzerbaijaniText | undefined =>
  texts.get(id) ?? addedById.get(id)?.locales.az;
/** Rounds in Azerbaijani draw only from what has been translated. */
export const inAzerbaijani = (q: Pick<Question, "id">) =>
  !!azerbaijaniText(q.id);
