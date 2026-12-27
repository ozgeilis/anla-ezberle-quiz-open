// Match and Order stages hold nothing but match/order puzzles: every other
// question still planned there gives its place to a spare puzzle of the stage's
// level. Puzzles already planned keep theirs, and a second run changes nothing.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { puzzleKind, puzzles, type Puzzle } from "../src/content/puzzles";
import { stageActivity } from "../src/domain/journey/activities";
const path = "src/content/journey-v1.json";
const manifest = JSON.parse(readFileSync(path, "utf8")) as {
  stages: { id: number; questionIds: string[] }[];
};
const level = (stage: number) =>
  stage <= 50 ? "easy" : stage <= 80 ? "medium" : "hard";
/** Six pairs to match and four rows to order. */
const wanted = { match: 6, order: 4 };
const planned = new Set(manifest.stages.flatMap((s) => s.questionIds));
const spare = puzzles.filter((p) => !planned.has(p.id));
const byId = new Map(puzzles.map((p) => [p.id, p]));
for (const stage of manifest.stages) {
  if (stageActivity(stage.id) !== "puzzle") continue;
  const own = stage.questionIds.flatMap((id) => byId.get(id) ?? []);
  while (own.length < 10) {
    const kind =
      own.filter((p) => p.kind === "match").length < wanted.match
        ? "match"
        : "order";
    const times = (p: Puzzle) =>
      own.filter((o) => o.question === p.question).length;
    // The stage's level first, then the prompt it has asked least.
    const next = spare
      .filter((p) => p.kind === kind)
      .sort(
        (a, b) =>
          Number(b.difficulty === level(stage.id)) -
            Number(a.difficulty === level(stage.id)) || times(a) - times(b),
      )[0];
    assert(next, `stage ${stage.id}: no ${kind} left`);
    spare.splice(spare.indexOf(next), 1);
    own.push(next);
  }
  // Kinds take turns, and the same prompt never comes twice in a row if avoidable.
  const left = [...own];
  const row: Puzzle[] = [];
  while (left.length) {
    const last = row.at(-1);
    const orders = left.filter((p) => p.kind === "order").length;
    const next =
      left.find(
        (p) =>
          p.question !== last?.question &&
          (last?.kind === "order" || orders * 2 < left.length - 1
            ? p.kind === "match"
            : p.kind === "order"),
      ) ??
      left.find((p) => p.question !== last?.question) ??
      left[0]!;
    left.splice(left.indexOf(next), 1);
    row.push(next);
  }
  stage.questionIds = row.map((p) => p.id);
  console.log(
    stage.id,
    row.map((p) => `${p.kind[0]}:${p.difficulty[0]}`).join(" "),
  );
}
const ids = manifest.stages.flatMap((s) => s.questionIds);
assert.equal(new Set(ids).size, ids.length);
assert(ids.every((id, i) => !puzzleKind(id) || (i / 10) % 10 >= 8));
writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${spare.length} puzzles spare`);
