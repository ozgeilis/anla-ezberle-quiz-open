// Swaps every retired question still planned on the journey for one that fits:
// same difficulty, same activity in Turkish, English and Azerbaijani, and no
// fact the journey already asks. New questions come first, then spare ones.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { addedById, addedQuestions } from "../src/content/added";
import { easyQuestions } from "../src/content/easy";
import { journeyQuestion } from "../src/content/puzzles/lookup";
import { questions, type Question } from "../src/content/questions";
import { isRetired } from "../src/content/retired";
import { selectionConceptKeys } from "../src/domain/game/concepts";
import {
  blankSentence,
  questionActivity,
  stageActivity,
  wordEligible,
} from "../src/domain/journey/activities";
import { localizeQuestion } from "../src/localization/questions/catalog";
const path = "src/content/journey-v1.json";
const manifest = JSON.parse(readFileSync(path, "utf8")) as {
  stages: { id: number; questionIds: string[] }[];
};
const answer = (q: Question) =>
  q.options.find((o) => o.id === q.correctOptionId)!.text;
const views = (q: Question) => {
  const own = addedById.get(q.id);
  const correct = q.options.findIndex((o) => o.id === q.correctOptionId);
  const texts = (["tr", "en"] as const).map((language) => {
    const local = localizeQuestion(q, language, 74);
    return {
      options: local.options.map((o) => o.text),
      explanation: local.explanation,
    };
  });
  if (own)
    texts.push({ ...own.locales.az, options: [...own.locales.az.options] });
  return texts.map((text) => ({ id: q.id, correct, ...text }));
};
const fits = (q: Question, activity: string) =>
  activity === "word"
    ? views(q).every(wordEligible)
    : activity === "blank"
      ? views(q).every((view) => blankSentence(view))
      : true;
const keysOf = (q: Question) =>
  selectionConceptKeys(q).filter((key) => !key.startsWith("template:"));
const planned = new Set(manifest.stages.flatMap((s) => s.questionIds));
const placed = new Set(
  [...planned]
    .filter((id) => !isRetired(id))
    .flatMap((id) => keysOf(journeyQuestion(id)!)),
);
const bank = questions.filter(
  (q) => q.reviewStatus === "approved" && !isRetired(q.id),
);
const short = (q: Question) => q.question.length + answer(q).length;
const pool = [
  ...addedQuestions,
  ...[...easyQuestions].sort((a, b) => short(a) - short(b)),
  ...[...bank].sort((a, b) => short(a) - short(b)),
].filter((q) => !planned.has(q.id));
let swapped = 0;
const scarce = ["word", "blank", "truefalse", "mixed", "quiz"];
for (const stage of [...manifest.stages].sort(
  (a, b) =>
    scarce.indexOf(stageActivity(a.id)) - scarce.indexOf(stageActivity(b.id)) ||
    a.id - b.id,
))
  stage.questionIds.forEach((id, i) => {
    if (!isRetired(id)) return;
    const old = journeyQuestion(id)!;
    const others = stage.questionIds
      .filter((other) => other !== id && !isRetired(other))
      .map((other) => journeyQuestion(other)!);
    // The finale changes its activity from question to question.
    const activity = questionActivity(stageActivity(stage.id), i, {
      id: "free",
      options: ["Aaaa", "Bbbb", "Cccc", "Dddd"],
      correct: 0,
      explanation: "Bu cümlede cevap Aaaa olarak geçiyor.",
    });
    const templates = new Set(others.flatMap(selectionConceptKeys));
    const ok = (q: Question, perSubject: number) =>
      q.difficulty === old.difficulty &&
      fits(q, activity) &&
      keysOf(q).every((key) => !placed.has(key)) &&
      selectionConceptKeys(q).every((key) => !templates.has(key)) &&
      others.every((o) => answer(o) !== answer(q)) &&
      others.filter((o) => o.categoryId === q.categoryId).length < perSubject;
    const next = pool.find((q) => ok(q, 4)) ?? pool.find((q) => ok(q, 10));
    assert(next, `stage ${stage.id}: nothing fits ${id} (${activity})`);
    pool.splice(pool.indexOf(next), 1);
    keysOf(next).forEach((key) => placed.add(key));
    stage.questionIds[i] = next.id;
    swapped++;
    console.log(stage.id, activity, id, "→", next.id, next.question);
  });
const ids = manifest.stages.flatMap((s) => s.questionIds);
assert.equal(new Set(ids).size, ids.length);
writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${swapped} swapped`);
