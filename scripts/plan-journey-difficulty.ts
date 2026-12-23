// Authoring step before v1 is published: lays out all 100 stages again with a
// gentle start. Half of stages 1–50 are everyday questions; hard ones only
// arrive after 50 and grow from there. Output is stable between runs.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { easyQuestions } from "../src/content/easy";
import { puzzles } from "../src/content/puzzles";
import { playableQuestions } from "../src/content/questions";
import type { Question } from "../src/content/questions/model";
import {
  blankSentence,
  hashText,
  stageActivity,
  wordEligible,
} from "../src/domain/journey/activities";
import { selectionConceptKeys } from "../src/domain/game/concepts";
import { localizeQuestion } from "../src/localization/questions/catalog";
const path = "src/content/journey-v1.json";
const manifest = JSON.parse(readFileSync(path, "utf8")) as {
  stages: { id: number; questionIds: string[] }[];
};
type Kind = "everyday" | "easy" | "medium" | "hard";
/** Ten questions per stage, for each group of ten stages. */
const curve: Record<Kind, number>[] = [
  { everyday: 8, easy: 2, medium: 0, hard: 0 },
  { everyday: 8, easy: 2, medium: 0, hard: 0 },
  { everyday: 7, easy: 2, medium: 1, hard: 0 },
  { everyday: 6, easy: 2, medium: 2, hard: 0 },
  { everyday: 5, easy: 2, medium: 3, hard: 0 },
  { everyday: 3, easy: 2, medium: 4, hard: 1 },
  { everyday: 2, easy: 2, medium: 4, hard: 2 },
  { everyday: 1, easy: 2, medium: 5, hard: 2 },
  { everyday: 0, easy: 1, medium: 6, hard: 3 },
  { everyday: 0, easy: 1, medium: 5, hard: 4 },
];
const answer = (q: Question) =>
  q.options.find((o) => o.id === q.correctOptionId)!.text;
const effort = (q: Question) =>
  q.question.length + q.options.reduce((sum, o) => sum + o.text.length, 0) / 2;
/** Short ones first, with enough noise to mix the subjects. */
const noise = (id: string) => {
  let n = hashText(id);
  n = Math.imul(n ^ (n >>> 15), 2246822507);
  n = Math.imul(n ^ (n >>> 13), 3266489909);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const mixed = (list: readonly Question[]) =>
  [...list].sort(
    (a, b) => effort(a) + noise(a.id) * 60 - (effort(b) + noise(b.id) * 60),
  );
const bank = playableQuestions("production");
// The shortest, plainest questions of each level come first.
const byEffort = (level: string) =>
  bank
    .filter((q) => q.difficulty === level)
    .sort((a, b) => effort(a) - effort(b) || a.id.localeCompare(b.id));
const pools: Record<Kind, Question[]> = {
  everyday: mixed(easyQuestions),
  easy: byEffort("easy"),
  medium: byEffort("medium"),
  hard: byEffort("hard"),
};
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
/** Facts already placed anywhere on the journey. */
const placed = new Set<string>();
const factKeys = (q: Question) =>
  selectionConceptKeys(q).filter((k) => !k.startsWith("template:"));
const chosen = new Map<number, Question[]>();
const take = (stage: number, kind: Kind, count: number, activity: string) => {
  const own = chosen.get(stage) ?? [];
  chosen.set(stage, own);
  for (let n = 0; n < count; n++) {
    const keys = new Set(own.flatMap(selectionConceptKeys)),
      answers = new Set(own.map(answer));
    const ok = (q: Question, limit: number) =>
      own.filter((o) => o.categoryId === q.categoryId).length < limit &&
      !answers.has(answer(q)) &&
      factKeys(q).every((k) => !placed.has(k)) &&
      selectionConceptKeys(q).every((k) => !keys.has(k));
    const pool = pools[kind];
    const next =
      pool.find((q) => ok(q, 4) && fits(q, activity)) ??
      pool.find((q) => ok(q, 10) && fits(q, activity)) ??
      pool.find((q) => ok(q, 10));
    assert(next, `${stage}: no ${kind} left`);
    pool.splice(pool.indexOf(next), 1);
    own.push(next);
    factKeys(next).forEach((k) => placed.add(k));
  }
};
const quota = (stage: number) => curve[Math.ceil(stage / 10) - 1]!;
const kinds: Kind[] = ["everyday", "easy", "medium", "hard"];
/** The very first round: things nearly everyone knows. */
const welcome = [
  "ez-0190",
  "ez-0097",
  "ez-0001",
  "ez-0014",
  "ez-0201",
  "ez-0018",
  "ez-0096",
  "ez-0080",
];
for (const id of welcome) {
  const q = pools.everyday.find((o) => o.id === id)!;
  pools.everyday.splice(pools.everyday.indexOf(q), 1);
  chosen.set(1, [...(chosen.get(1) ?? []), q]);
  factKeys(q).forEach((k) => placed.add(k));
}
// Letters and gaps are the scarcest shapes, so their stages choose first.
const order = ["word", "puzzle", "blank", "truefalse", "mixed", "quiz"];
const stages = [...manifest.stages].sort(
  (a, b) =>
    order.indexOf(stageActivity(a.id)) - order.indexOf(stageActivity(b.id)) ||
    a.id - b.id,
);
const spare = [...puzzles];
for (const stage of stages) {
  const activity = stageActivity(stage.id);
  const share = quota(stage.id);
  if (activity !== "puzzle") {
    for (const kind of kinds)
      take(
        stage.id,
        kind,
        // The welcome questions are already in place.
        share[kind] -
          (stage.id === 1 && kind === "everyday" ? welcome.length : 0),
        activity,
      );
    continue;
  }
  // Four letter puzzles between six match/order ones.
  const letters: Kind =
    stage.id <= 50 ? "everyday" : stage.id <= 80 ? "easy" : "medium";
  take(stage.id, letters, 4, "word");
}
const level = (stage: number) =>
  stage <= 50 ? "easy" : stage <= 80 ? "medium" : "hard";
for (const stage of manifest.stages) {
  const own = chosen.get(stage.id)!;
  if (stageActivity(stage.id) !== "puzzle") {
    // Plain ones open the stage; the hardest close it.
    stage.questionIds = own.map((q) => q.id);
    continue;
  }
  const used = new Set<string>();
  const puzzle = (kind: "match" | "order") => {
    const fit = spare.filter((p) => p.kind === kind);
    const fresh = (p: (typeof fit)[number]) => !used.has(p.question);
    const wanted = level(stage.id);
    const next =
      fit.find((p) => p.difficulty === wanted && fresh(p)) ??
      fit.find((p) => p.difficulty === wanted) ??
      fit.find((p) => p.difficulty === "medium" && fresh(p)) ??
      fit.find(fresh) ??
      fit[0]!;
    spare.splice(spare.indexOf(next), 1);
    used.add(next.question);
    return next.id;
  };
  const p = (
    (stage.id <= 50
      ? ["match", "order", "match", "match", "order", "match"]
      : ["match", "order", "match", "order", "match", "order"]) as (
      "match" | "order"
    )[]
  ).map(puzzle);
  const w = own.map((q) => q.id);
  stage.questionIds = [
    p[0]!,
    w[0]!,
    p[1]!,
    w[1]!,
    p[2]!,
    w[2]!,
    p[3]!,
    p[4]!,
    w[3]!,
    p[5]!,
  ];
}
const all = manifest.stages.flatMap((s) => s.questionIds);
assert.equal(new Set(all).size, 1000);
writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
const known = new Map([...bank, ...puzzles].map((q) => [q.id, q.difficulty]));
for (let i = 0; i < 100; i += 10) {
  const count: Record<string, number> = {};
  for (const id of all.slice(i * 10, i * 10 + 100)) {
    const key = id.startsWith("ez-")
      ? "everyday"
      : id.startsWith("pz-")
        ? `puzzle-${known.get(id)}`
        : known.get(id)!;
    count[key] = (count[key] ?? 0) + 1;
  }
  console.log(`${i + 1}-${i + 10}`, JSON.stringify(count));
}
console.log(`${pools.everyday.length} everyday, ${spare.length} puzzles spare`);
