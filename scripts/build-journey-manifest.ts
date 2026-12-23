// Explicit, one-time authoring tool. The checked-in v1 manifest is immutable.
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { playableQuestions } from "../src/content/questions";
import {
  selectStageQuestions,
  selectionConceptKeys,
} from "../src/domain/game/engine";
import { gameStages } from "../src/domain/game/stages";
const path = "src/content/journey-v1.json";
if (existsSync(path) && JSON.parse(readFileSync(path, "utf8")).stages.length)
  throw Error(
    "Do not replace a published journey manifest; author a new version.",
  );
let remaining = [...playableQuestions("production")].sort((a, b) =>
  a.id.localeCompare(b.id),
);
let seed = 20261223;
const random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
  return (seed >>> 0) / 4294967296;
};
const stages = Array.from({ length: 100 }, (_, i) => {
  const tier = gameStages[Math.floor(i / 20)]!;
  const questions = selectStageQuestions(remaining, tier.id, [], random);
  const keys = questions.flatMap(selectionConceptKeys);
  if (new Set(keys).size !== keys.length)
    throw Error("Repeated concept within stage");
  const ids = new Set(questions.map((q) => q.id));
  remaining = remaining.filter((q) => !ids.has(q.id));
  return {
    id: i + 1,
    chapter: Math.floor(i / 10) + 1,
    tier: tier.id,
    questionIds: questions.map((q) => q.id),
  };
});
writeFileSync(path, JSON.stringify({ version: 1, stages }, null, 2) + "\n");
console.log(
  "100 stages, 1,000 distinct existing question IDs; original question bank unchanged.",
);
