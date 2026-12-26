import { puzzleKind } from "../../content/puzzles";
import type { Language } from "../../localization/language";
/** Presentations of the same sourced question; grading never changes. */
export type Activity =
  "quiz" | "word" | "blank" | "truefalse" | "order" | "match";
export type StageActivity =
  Exclude<Activity, "order" | "match"> | "puzzle" | "mixed";
/** Activities that can be played on their own, outside the journey. */
export const freeActivities = ["word", "blank", "truefalse", "puzzle"] as const;
export type FreeActivity = (typeof freeActivities)[number];
export interface ActivityQuestion {
  id: string;
  options: readonly string[];
  correct: number;
  explanation: string;
}
/** Every ten stages: 3 fill-in, 5 true/false, 7 letters, 9 match and order, 10 final. */
export function stageActivity(stage: number): StageActivity {
  return (
    (
      {
        3: "blank",
        5: "truefalse",
        7: "word",
        9: "puzzle",
        0: "mixed",
      } as const
    )[(stage % 10) as 0 | 3 | 5 | 7 | 9] ?? "quiz"
  );
}
const LETTERS = /^\p{L}{3,9}$/u;
const isLetter = (value: string | undefined) => !!value && /\p{L}/u.test(value);
export const wordEligible = (q: ActivityQuestion) =>
  LETTERS.test(q.options[q.correct] ?? "");
/** An option as written, and as it reads inside a sentence (Turkish or English). */
const spellings = (option: string) => {
  const first = option.charAt(0),
    rest = option.slice(1);
  const lower =
    first === "İ" ? ["i"] : first === "I" ? ["ı", "i"] : [first.toLowerCase()];
  return [...new Set([option, ...lower.map((letter) => letter + rest)])];
};
/** A sourced explanation sentence that names the answer and no other option. */
export function blankSentence(q: ActivityQuestion) {
  const answer = q.options[q.correct] ?? "";
  if (!answer) return null;
  for (const sentence of q.explanation.split(/(?<=[.!?])\s+/u)) {
    if (sentence.length > 170 || sentence.length < answer.length + 15) continue;
    if (q.options.some((o, i) => i !== q.correct && sentence.includes(o)))
      continue;
    const found = spellings(answer).flatMap((form) => {
      const first = sentence.indexOf(form);
      return first < 0 ? [] : [first, sentence.indexOf(form, first + 1)];
    });
    const at = Math.max(...found);
    if (
      found.filter((index) => index >= 0).length !== 1 ||
      isLetter(sentence[at - 1]) ||
      isLetter(sentence[at + answer.length])
    )
      continue;
    return {
      before: sentence.slice(0, at),
      after: sentence.slice(at + answer.length),
    };
  }
  return null;
}
export function hashText(text: string) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++)
    value = Math.imul(value ^ text.charCodeAt(i), 16777619);
  return value >>> 0;
}
/** Falls back to four options whenever a question cannot carry the activity. */
export function questionActivity(
  stage: StageActivity | Activity,
  index: number,
  q: ActivityQuestion,
): Activity {
  const puzzle = puzzleKind(q.id);
  if (puzzle) return puzzle;
  const wanted =
    stage === "mixed"
      ? (["quiz", "truefalse", "word", "blank"] as const)[index % 4]!
      : stage === "puzzle"
        ? // Only rounds saved before these stages became puzzles alone.
          "word"
        : stage;
  if (wanted === "word" && !wordEligible(q)) return "quiz";
  if (wanted === "blank" && !blankSentence(q)) return "quiz";
  return wanted;
}
const ORDER_SPLIT = /\s[→←]\s/u;
/** Items of an ordering puzzle, first to last, read from its answer text. */
export const orderItems = (q: ActivityQuestion) =>
  (q.options[q.correct] ?? "").split(ORDER_SPLIT);
export const matchPairs = (q: ActivityQuestion) =>
  (q.options[q.correct] ?? "")
    .split(" · ")
    .map((pair) => pair.split(" = ") as [string, string]);
/** A stable arrangement that is never already solved. */
export function arrange(count: number, key: string) {
  const list = Array.from({ length: count }, (_, i) => i);
  let seed = hashText(key);
  for (let i = count - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list.every((value, i) => value === i)
    ? [...list.slice(1), list[0]!]
    : list;
}
/** The statement under test: the real answer or a stable wrong option. */
export function trueFalseOption(q: ActivityQuestion) {
  const hash = hashText(`tf:${q.id}`);
  return hash % 2 ? q.correct : (q.correct + 1 + (hash % 3)) % 4;
}
/** "False" to a wrong statement is a right answer, and is recorded as one. */
export function trueFalseAnswer(q: ActivityQuestion, saysTrue: boolean) {
  const shown = trueFalseOption(q);
  if (saysTrue) return shown;
  return shown === q.correct ? (q.correct + 1) % 4 : q.correct;
}
/** Explicit Turkish casing: engines differ in locale support. */
export function upper(text: string, language: Language) {
  return language === "tr" || language === "az"
    ? text.replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase()
    : text.toUpperCase();
}
export interface LetterPuzzle {
  answer: string[];
  tiles: string[];
  /** Arabic words fill from the right, whatever the screen's language is. */
  rtl: boolean;
}
const ARABIC_LETTERS = /[\u0600-\u06ff]/u;
export function letterPuzzle(
  q: ActivityQuestion,
  language: Language,
): LetterPuzzle {
  const answer = [...upper(q.options[q.correct] ?? "", language)];
  // Easy questions have no Arabic yet, so an Arabic screen can ask for a Latin
  // word: the extra tiles must come from the same alphabet as the answer.
  const rtl = ARABIC_LETTERS.test(answer.join(""));
  const pool = rtl
    ? "ابترسلمنويهد"
    : language === "tr"
      ? "AEİILNRKSMTU"
      : language === "az"
        ? "AƏİILNRDSMTB"
        : "AEIOLNRKSMTU";
  let seed = hashText(`word:${q.id}`);
  const next = (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * limit);
  };
  // The first letter is given, so it is not among the tiles.
  const tiles = answer.slice(1);
  const extra = Math.max(2, 8 - tiles.length);
  for (let i = 0; i < extra; i++) tiles.push([...pool][next(pool.length)]!);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = next(i + 1);
    [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
  }
  return { answer, tiles, rtl };
}
