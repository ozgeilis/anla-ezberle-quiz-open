// Authoring step: adds stages 101-150 behind the published ones, which stay
// exactly as they are because saved rounds point at them. Owner's wish, 27 Dec
// 2026: a notch harder than the first stages, nothing silly, one or two truly
// hard questions a stage. Every chosen question was read by hand; the ones
// that read badly are listed in `unfit`. Output is stable between runs.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { easyQuestions } from "../src/content/easy";
import { puzzles } from "../src/content/puzzles";
import { playBank } from "../src/content/play";
import type { Question } from "../src/content/questions/model";
import {
  blankSentence,
  hashText,
  stageActivity,
  wordEligible,
} from "../src/domain/journey/activities";
import { selectionConceptKeys } from "../src/domain/game/concepts";
import { localizeQuestion } from "../src/localization/questions/catalog";
import unfitIds from "./journey-unfit.json";

const path = "src/content/journey-v1.json";
const manifest = JSON.parse(readFileSync(path, "utf8")) as {
  version: number;
  stages: {
    id: number;
    chapter: number;
    tier: string;
    questionIds: string[];
  }[];
};
manifest.stages = manifest.stages.slice(0, 100);
const unfit = new Set(unfitIds);
type Kind = "everyday" | "easy" | "medium" | "hard";
/** Ten questions per stage, for each group of ten stages after the hundredth. */
const curve: Record<Kind, number>[] = [
  { everyday: 3, easy: 3, medium: 3, hard: 1 },
  { everyday: 3, easy: 2, medium: 4, hard: 1 },
  { everyday: 2, easy: 3, medium: 4, hard: 1 },
  { everyday: 2, easy: 2, medium: 4, hard: 2 },
  { everyday: 2, easy: 2, medium: 4, hard: 2 },
];
const kinds: Kind[] = ["everyday", "easy", "medium", "hard"];
const noise = (id: string) => {
  let n = hashText(`far:${id}`);
  n = Math.imul(n ^ (n >>> 15), 2246822507);
  n = Math.imul(n ^ (n >>> 13), 3266489909);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const effort = (q: Question) =>
  q.question.length + q.options.reduce((sum, o) => sum + o.text.length, 0) / 2;
/** Verse numbers and long texts test patience, not knowledge. */
const plain = (q: Question) =>
  q.question.length <= 95 &&
  !/\d+\/\d+|\d+['’][a-zçğıöşü]+ (âyet|ayet)/u.test(q.question) &&
  q.options.every((o) => o.text.length <= 34);
const byEffort = (list: readonly Question[]) =>
  list
    .filter((q) => plain(q) && !unfit.has(q.id))
    .sort(
      (a, b) => effort(a) + noise(a.id) * 60 - effort(b) - noise(b.id) * 60,
    );
const bank = playBank("production");
const level = (name: string) =>
  byEffort(bank.filter((q) => q.difficulty === name));
const used = new Set(manifest.stages.flatMap((s) => s.questionIds));
const pools: Record<Kind, Question[]> = {
  everyday: byEffort(easyQuestions),
  easy: level("easy"),
  medium: level("medium"),
  hard: level("hard"),
};
const factKeys = (q: Question) =>
  selectionConceptKeys(q).filter((k) => !k.startsWith("template:"));
const all = new Map(
  [...easyQuestions, ...bank, ...puzzles].map((q) => [q.id, q as Question]),
);
const placed = new Set(
  [...used].flatMap((id) => (all.has(id) ? factKeys(all.get(id)!) : [])),
);
const answer = (q: Question) =>
  q.options.find((o) => o.id === q.correctOptionId)!.text;
const fits = (q: Question, activity: string) =>
  (activity !== "word" && activity !== "blank") ||
  (["tr", "en"] as const).every((language) => {
    const local = localizeQuestion(q, language, 74);
    const view = {
      id: q.id,
      options: local.options.map((o) => o.text),
      correct: local.options.findIndex((o) => o.id === q.correctOptionId),
      explanation: local.explanation,
    };
    return activity === "word" ? wordEligible(view) : !!blankSentence(view);
  });
const chosen = new Map<number, Question[]>();
const take = (stage: number, kind: Kind, activity: string) => {
  const own = chosen.get(stage) ?? [];
  chosen.set(stage, own);
  const keys = new Set(own.flatMap(selectionConceptKeys)),
    answers = new Set(own.map(answer));
  const ok = (q: Question, limit: number) =>
    !used.has(q.id) &&
    own.filter((o) => o.categoryId === q.categoryId).length < limit &&
    !answers.has(answer(q)) &&
    factKeys(q).every((k) => !placed.has(k)) &&
    selectionConceptKeys(q).every((k) => !keys.has(k)) &&
    fits(q, activity);
  const next =
    pools[kind].find((q) => ok(q, 3)) ?? pools[kind].find((q) => ok(q, 6));
  assert(next, `${stage}: no ${kind} for ${activity}`);
  used.add(next.id);
  factKeys(next).forEach((k) => placed.add(k));
  own.push(next);
};
const ids = Array.from({ length: 50 }, (_, i) => 101 + i);
// Letters and gaps are the scarcest shapes, so their stages choose first.
const order = ["word", "blank", "truefalse", "mixed", "quiz"];
for (const stage of ids
  .filter((id) => stageActivity(id) !== "puzzle")
  .sort(
    (a, b) =>
      order.indexOf(stageActivity(a)) - order.indexOf(stageActivity(b)) ||
      a - b,
  ))
  for (const kind of kinds)
    for (let n = 0; n < curve[Math.ceil(stage / 10) - 11]![kind]; n++)
      take(stage, kind, stageActivity(stage));

// Ordering surahs by their number of verses is guesswork, so it stays out.
const spare = puzzles.filter(
  (p) =>
    !used.has(p.id) &&
    !unfit.has(p.id) &&
    !p.question.includes("azdan çoğa sırala"),
);
/** Six pairs to match and four rows to order; at most three of them hard. */
const puzzleStage = () => {
  const own: (typeof puzzles)[number][] = [];
  const kindsInTurn =
    "match order match order match match order match order match";
  for (const kind of kindsInTurn.split(" ")) {
    const hard = own.filter((p) => p.difficulty === "hard").length;
    const times = (p: Question) =>
      own.filter((o) => o.question === p.question).length * 3 +
      Number(own.at(-1)?.question === p.question) * 9;
    const cost = (p: Question) =>
      times(p) +
      (p.difficulty === "hard" ? (hard < 3 ? 1 : 30) : 0) +
      Number(p.difficulty === "easy") * 0.5;
    const next = spare
      .filter((p) => p.kind === kind)
      .sort((a, b) => cost(a) - cost(b))[0];
    assert(next, `no ${kind} puzzle left`);
    spare.splice(spare.indexOf(next), 1);
    own.push(next);
  }
  return own;
};
for (const id of ids)
  manifest.stages.push({
    id,
    chapter: Math.ceil(id / 10),
    tier: "master",
    questionIds: (stageActivity(id) === "puzzle"
      ? puzzleStage()
      : chosen.get(id)!
    ).map((q) => q.id),
  });
const every = manifest.stages.flatMap((s) => s.questionIds);
assert.equal(new Set(every).size, 1500);
writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
if (process.argv.includes("--print"))
  for (const stage of manifest.stages.slice(100)) {
    console.log(`# ${stage.id} ${stageActivity(stage.id)}`);
    for (const id of stage.questionIds) {
      const q = all.get(id)!;
      const wrong = q.options.filter((o) => o.id !== q.correctOptionId);
      console.log(
        `${id} ${id.startsWith("ez") ? "E" : q.difficulty[0]} ${q.question} => ${answer(q)} | ${id.startsWith("pz") ? "" : wrong.map((o) => o.text).join(" / ")}`,
      );
    }
  }
