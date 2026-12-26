import type { Language } from "../localization/language";
import { localizeQuestion } from "../localization/questions/catalog";
import type { MeclisQuestion } from "../domain/meclis/model";
import { inArabic } from "./ar";
import { stageBank } from "./play";
import type { Question } from "./questions";
export const meclisThemes = [
  "mixed",
  "ramadan",
  "kandil",
  "siyer",
  "quran",
  "family",
] as const;
export type MeclisTheme = (typeof meclisThemes)[number];
export const isMeclisTheme = (value: string): value is MeclisTheme =>
  (meclisThemes as readonly string[]).includes(value);
/** A verse or hadith number cannot be recalled in twenty seconds. */
const reference = /\d+\s*\/\s*\d+|rivayet|’nin aktardığı|mealinde/i;
const subjects: Record<Exclude<MeclisTheme, "mixed" | "family">, RegExp> = {
  ramadan:
    /ramazan|oruç|oruc|iftar|sahur|imsak|fitre|fıtır|teravih|itikâf|kadir gecesi|kadr sûresi|mukabele/i,
  kandil:
    /kandili|kandil gecesi|mi‘?râ?c (gece|hâdise)|mîrac|isrâ ve|regaib|berat gecesi|mevlid|kadir gecesi|kadr sûresi|üç aylar|(receb|recep|şâ?ban) ayı|mi‘râciyye|bin aydan/i,
  siyer:
    /hicret|peygamberimiz|hz\. peygamber|hz\. muhammed|bedir|uhud|hendek|hudeybiye|sevr|kubâ|ensar|muhacir|vedâ? hac/i,
  quran: /sûre|kur['’]an|âyet|cüz|hafız|hâfız|tecvid|vahiy|vahy/i,
};
const readable = (q: Question) =>
  q.question.length <= 130 && q.options.every((o) => o.text.length <= 48);
const pools = new Map<MeclisTheme, readonly Question[]>();
/** Short, memorable questions that exist in every language. */
export function meclisPool(theme: MeclisTheme): readonly Question[] {
  let pool = pools.get(theme);
  if (!pool) {
    pool = stageBank("production", "az").filter(
      (q) =>
        inArabic(q) &&
        readable(q) &&
        !reference.test(q.question) &&
        (theme === "family"
          ? /^(ez|nq)-/.test(q.id) && q.difficulty === "easy"
          : theme === "mixed"
            ? q.difficulty !== "hard"
            : q.difficulty !== "hard" && subjects[theme].test(q.question)),
    );
    pools.set(theme, pool);
  }
  return pool;
}
function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}
export function meclisQuestion(
  question: Question,
  random: () => number,
): MeclisQuestion {
  const order = shuffled([0, 1, 2, 3], random);
  const text = (language: Language) => {
    const q = localizeQuestion(question, language, 74);
    return {
      q: q.question,
      o: order.map((i) => q.options[i]!.text),
      e: q.explanation,
    };
  };
  return {
    t: { tr: text("tr"), en: text("en"), az: text("az"), ar: text("ar") },
    c: order.findIndex(
      (i) => question.options[i]!.id === question.correctOptionId,
    ),
  };
}
/** Draws a quiz, preferring questions this host has not used lately. */
export function drawMeclis(
  theme: MeclisTheme,
  count: number,
  recent: readonly string[] = [],
  random: () => number = Math.random,
) {
  const used = new Set(recent);
  const pool = shuffled(meclisPool(theme), random);
  const fresh = pool.filter((q) => !used.has(q.id));
  const picked: Question[] = [];
  const concepts = new Set<string>();
  const take = (list: readonly Question[], strict: boolean) => {
    for (const q of list) {
      if (picked.length >= count) return;
      const concept = q.conceptGroup ?? q.id;
      if (picked.includes(q) || (strict && concepts.has(concept))) continue;
      concepts.add(concept);
      picked.push(q);
    }
  };
  take(fresh, true);
  take(pool, true);
  take(pool, false);
  return {
    ids: picked.map((q) => q.id),
    questions: picked.map((q) => meclisQuestion(q, random)),
  };
}
