import type { CategoryId, Question } from "../questions/model";
import type { Language } from "../../localization/language";
import { puzzleFacts, type PuzzleFacts, type PuzzleTopic } from "./facts";
import { surahs } from "./surahs";
import words from "./az-words.json";

const azerbaijani = (turkish: string) =>
  (words as Record<string, string>)[turkish.trim()] ?? turkish;

export type PuzzleKind = PuzzleFacts["kind"];
/** Ordering and matching puzzles kept outside the 3,000-question bank. */
export interface Puzzle extends Question {
  readonly kind: PuzzleKind;
  readonly locales: Record<
    Language,
    { question: string; options: readonly string[]; explanation: string }
  >;
}
const languages = ["tr", "en", "ar", "az"] as const;
type Text = Record<(typeof languages)[number], string>;
const text = (tr: string, en: string, ar: string): Text => ({
  tr,
  en,
  ar,
  az: azerbaijani(tr),
});
const oldest = text(
  "Olayları eskiden yeniye sırala.",
  "Put the events in order, earliest first.",
  "رتّب الأحداث من الأقدم إلى الأحدث.",
);
const topics: Record<
  PuzzleTopic,
  { category: CategoryId; prompt: Text; article: string }
> = {
  surahOrder: {
    category: "quran",
    prompt: text(
      "Sûreleri mushaftaki sırasına göre diz.",
      "Put the surahs in their mushaf order.",
      "رتّب السور حسب ترتيب المصحف.",
    ),
    article: "sure",
  },
  seerah: { category: "prophets", prompt: oldest, article: "muhammed" },
  surahLength: {
    category: "quran",
    prompt: text(
      "Sûreleri âyet sayısına göre azdan çoğa sırala.",
      "Order the surahs from fewest verses to most.",
      "رتّب السور حسب عدد آياتها من الأقل إلى الأكثر.",
    ),
    article: "ayet",
  },
  events: { category: "history", prompt: oldest, article: "tarih" },
  scholarsTime: {
    category: "history",
    prompt: text(
      "Âlimleri vefat tarihine göre eskiden yeniye sırala.",
      "Order the scholars by year of death, earliest first.",
      "رتّب العلماء حسب سنة الوفاة من الأقدم إلى الأحدث.",
    ),
    article: "ilim",
  },
  states: {
    category: "history",
    prompt: text(
      "Yöneticileri göreve geliş sırasına göre diz.",
      "Order the rulers by when they took office.",
      "رتّب الحكام حسب تولّيهم الحكم.",
    ),
    article: "halife",
  },
  prophetsTime: {
    category: "prophets",
    prompt: text(
      "Peygamberleri yaşadıkları döneme göre eskiden yeniye sırala.",
      "Order the prophets by era, earliest first.",
      "رتّب الأنبياء حسب زمانهم من الأقدم إلى الأحدث.",
    ),
    article: "peygamber",
  },
  months: {
    category: "general",
    prompt: text(
      "Hicrî ayları yıl içindeki sırasına göre diz.",
      "Put the Hijri months in calendar order.",
      "رتّب الأشهر الهجرية حسب تسلسلها في السنة.",
    ),
    article: "takvim",
  },
  worship: {
    category: "general",
    prompt: text(
      "Yapılış sırasına göre diz.",
      "Put these in the order they take place.",
      "رتّب ما يلي حسب وقت أدائه.",
    ),
    article: "ibadet",
  },
  esma: {
    category: "general",
    prompt: text(
      "Esmâ-i hüsnâyı anlamlarıyla eşleştir.",
      "Match the names of Allah with their meanings.",
      "صِل أسماء الله الحسنى بمعانيها.",
    ),
    article: "esma-i-husna",
  },
  terms: {
    category: "general",
    prompt: text(
      "Kavramları anlamlarıyla eşleştir.",
      "Match the terms with their meanings.",
      "صِل المصطلحات بمعانيها.",
    ),
    article: "fikih",
  },
  surahMeaning: {
    category: "quran",
    prompt: text(
      "Sûre adlarını anlamlarıyla eşleştir.",
      "Match the surah names with their meanings.",
      "صِل أسماء السور بمعانيها.",
    ),
    article: "sure",
  },
  verseCount: {
    category: "quran",
    prompt: text(
      "Sûreleri âyet sayılarıyla eşleştir.",
      "Match the surahs with their number of verses.",
      "صِل السور بعدد آياتها.",
    ),
    article: "ayet",
  },
  prophets: {
    category: "prophets",
    prompt: text(
      "Birbiriyle ilgili olanları eşleştir.",
      "Match what belongs together.",
      "صِل كل عنصر بما يناسبه.",
    ),
    article: "peygamber",
  },
  scholars: {
    category: "history",
    prompt: text(
      "Âlimleri eserleri veya alanlarıyla eşleştir.",
      "Match the scholars with their work or field.",
      "صِل العلماء بمؤلفاتهم أو مجالاتهم.",
    ),
    article: "ilim",
  },
  places: {
    category: "history",
    prompt: text(
      "Yerleri ve yapıları doğru bilgiyle eşleştir.",
      "Match the places with what fits them.",
      "صِل الأماكن والمعالم بما يناسبها.",
    ),
    article: "cami",
  },
  companions: {
    category: "prophets",
    prompt: text(
      "Sahâbîleri tanındıkları özellikle eşleştir.",
      "Match the Companions with what they are known for.",
      "صِل الصحابة بما عُرفوا به.",
    ),
    article: "sahabe",
  },
};
const knownCounts = [
  2, 3, 4, 12, 17, 18, 19, 24, 31, 36, 44, 48, 55, 56, 67, 78,
];
const names = surahs.map((row) => row.split("|") as string[]);
type Row = [string, string, string, string];
/** Twenty-six disjoint ordering sets: one surah from each part of the mushaf. */
const surahOrders: PuzzleFacts[] = Array.from({ length: 26 }, (_, i) => ({
  topic: "surahOrder",
  kind: "order",
  level: i % 3 === 0 ? "hard" : "medium",
  rows: [0, 1, 2, 3].map((part) =>
    names[part * 28 + i]!.slice(0, 3).join("|"),
  ) as Row,
}));
/** Mid-length surahs, ordered by a verse count that clearly differs. */
const byLength: PuzzleFacts[] = (() => {
  const rest = names
    .map((n, i) => ({ n, i }))
    .filter(({ i }) => i > 0 && i < 91 && !knownCounts.includes(i + 1))
    .sort((a, b) => Number(a.n[3]) - Number(b.n[3]));
  const quarter = Math.floor(rest.length / 4);
  return Array.from({ length: quarter }, (_, i) => ({
    topic: "surahLength",
    kind: "order",
    level: "hard",
    rows: [0, 1, 2, 3].map((part) => {
      const [tr, en, ar, count] = rest[part * quarter + i]!.n;
      return `${tr}@${count}|${en}@${count}|${ar}@${count}`;
    }) as Row,
  }));
})();
/** Verse counts must differ inside a set, or two pairs would both be right. */
const verseCounts: PuzzleFacts[] = (() => {
  const short = names
    .map((n, i) => ({ n, i }))
    .filter(({ i }) => i === 0 || i >= 91);
  const known = knownCounts.map((id) => ({ n: names[id - 1]!, i: id - 1 }));
  const sets: PuzzleFacts[] = [];
  for (const [pool, level] of [
    [short, "medium"],
    [known, "hard"],
  ] as const) {
    const left = [...pool];
    for (;;) {
      const picked: typeof left = [];
      for (const entry of left)
        if (picked.length < 4 && picked.every((p) => p.n[3] !== entry.n[3]))
          picked.push(entry);
      if (picked.length < 4) break;
      picked.forEach((p) => left.splice(left.indexOf(p), 1));
      sets.push({
        topic: "verseCount",
        kind: "match",
        level,
        rows: picked.map(({ n }) =>
          [0, 1, 2].map((k) => `${n[k]}=${n[3]}`).join("|"),
        ) as Row,
      });
    }
  }
  return sets;
})();
const PAIR_SPLIT = " · ";
const PAIR_LINK = " = ";
const orderings = [
  [0, 1, 2, 3],
  [1, 0, 3, 2],
  [2, 3, 0, 1],
  [3, 1, 2, 0],
];
/** Identity follows the facts, so adding or moving rows never renames others. */
function factId(facts: PuzzleFacts) {
  let value = 2166136261;
  for (const letter of `${facts.topic}:${facts.rows.map((r) => r.split("|")[0]).join("|")}`)
    value = Math.imul(value ^ letter.codePointAt(0)!, 16777619);
  return `pz-${facts.kind}-${(value >>> 0).toString(36)}`;
}
function build(facts: PuzzleFacts): Puzzle {
  const topic = topics[facts.topic];
  // Azerbaijani follows the Turkish cell word for word, from its own list.
  const cell = (row: string, language: number) => {
    const cells = row.split("|");
    if (language < 3) return cells[language]!.trim();
    const [items, count] = cells[0]!.trim().split("@");
    const own = items!.split("=").map(azerbaijani).join("=");
    return count ? `${own}@${count}` : own;
  };
  const locales = Object.fromEntries(
    languages.map((language, l) => {
      const arrow = language === "ar" ? " ← " : " → ";
      const rows = facts.rows.map((row) => cell(row, l));
      let options: string[], explanation: string;
      if (facts.kind === "order") {
        const items = rows.map((r) => r.split("@")[0]!);
        options = orderings.map((o) => o.map((i) => items[i]!).join(arrow));
        explanation = rows
          .map((r) => r.replace(/@(\d+)$/u, " ($1)"))
          .join(arrow);
      } else {
        const pairs = rows.map((r) => r.split("=") as [string, string]);
        options = [0, 1, 2, 3].map((shift) =>
          pairs
            .map(([a], i) => a + PAIR_LINK + pairs[(i + shift) % 4]![1])
            .join(PAIR_SPLIT),
        );
        explanation = options[0]!;
      }
      return [
        language,
        { question: topic.prompt[language], options, explanation },
      ];
    }),
  ) as unknown as Puzzle["locales"];
  const id = factId(facts);
  return {
    id,
    kind: facts.kind,
    locales,
    version: 1,
    categoryId: topic.category,
    difficulty: facts.level,
    question: locales.tr.question,
    options: locales.tr.options.map((t, i) => ({
      id: `o${i + 1}`,
      text: t,
    })) as unknown as Question["options"],
    correctOptionId: "o1",
    explanation: locales.tr.explanation,
    sources: [
      {
        title: "TDV İslâm Ansiklopedisi",
        publisher: "Türkiye Diyanet Vakfı",
        url: `https://islamansiklopedisi.org.tr/${topic.article}`,
        locator: "",
        supports: "",
        checkStatus: "unverified",
      },
    ],
    // Awaiting the owner's editorial review; not independently approved.
    reviewStatus: "draft",
    reviewNotes: "",
    updatedAt: "2026-12-23",
    conceptGroup: id,
  };
}
export const puzzles: readonly Puzzle[] = [
  ...puzzleFacts,
  ...surahOrders,
  ...verseCounts,
  ...byLength,
].map(build);
export const puzzleById: ReadonlyMap<string, Puzzle> = new Map(
  puzzles.map((p) => [p.id, p]),
);
export function puzzleKind(id: string): PuzzleKind | null {
  return id.startsWith("pz-order-")
    ? "order"
    : id.startsWith("pz-match-")
      ? "match"
      : null;
}
