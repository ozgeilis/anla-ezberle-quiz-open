// One-time authoring step before v1 is published: swaps existing question IDs
// between stages of the same tier and difficulty, so activity stages receive
// questions that can carry the activity in Turkish and English alike.
import { readFileSync, writeFileSync } from "node:fs";
import { playableQuestions, questionById } from "../src/content/questions";
import {
  blankSentence,
  stageActivity,
  wordEligible,
} from "../src/domain/journey/activities";
import { selectionConceptKeys } from "../src/domain/game/engine";
import { localizeQuestion } from "../src/localization/questions/catalog";
const path = "src/content/journey-v1.json";
const manifest = JSON.parse(readFileSync(path, "utf8")) as {
  stages: { id: number; tier: string; questionIds: string[] }[];
};
const fits = (id: string, activity: "word" | "blank") =>
  (["tr", "en"] as const).every((language) => {
    const q = localizeQuestion(questionById.get(id)!, language, 74);
    const view = {
      id,
      options: q.options.map((o) => o.text),
      correct: q.options.findIndex((o) => o.id === q.correctOptionId),
      explanation: q.explanation,
    };
    return activity === "word" ? wordEligible(view) : !!blankSentence(view);
  });
const level = (id: string) => questionById.get(id)!.difficulty;
const distinct = (ids: string[]) => {
  const keys = ids.flatMap((id) => selectionConceptKeys(questionById.get(id)!));
  return new Set(keys).size === keys.length;
};
for (const target of manifest.stages) {
  const activity = stageActivity(target.id);
  if (activity !== "word" && activity !== "blank") continue;
  target.questionIds.forEach((id, i) => {
    if (fits(id, activity)) return;
    for (const donor of manifest.stages) {
      if (donor.tier !== target.tier || stageActivity(donor.id) !== "quiz")
        continue;
      const j = donor.questionIds.findIndex((other) => {
        if (level(other) !== level(id) || !fits(other, activity)) return false;
        const a = target.questionIds.with(i, other),
          b = donor.questionIds.map((x) => (x === other ? id : x));
        return distinct(a) && distinct(b);
      });
      if (j < 0) continue;
      target.questionIds[i] = donor.questionIds[j]!;
      donor.questionIds[j] = id;
      return;
    }
    // Nothing left in the tier: bring in an unused approved question instead.
    const used = new Set(manifest.stages.flatMap((s) => s.questionIds));
    const spare = playableQuestions("production").find(
      (q) =>
        !used.has(q.id) &&
        q.difficulty === level(id) &&
        fits(q.id, activity) &&
        distinct(target.questionIds.with(i, q.id)),
    );
    if (spare) target.questionIds[i] = spare.id;
  });
  console.log(
    target.id,
    activity,
    target.questionIds.filter((id) => fits(id, activity)).length,
  );
}
writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
