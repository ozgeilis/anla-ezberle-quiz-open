// One-time authoring step before v1 is published: six match/order puzzles in
// every ninth stage. The rest stay spare, so a replayed stage gets new ones.
import { readFileSync, writeFileSync } from "node:fs";
import { puzzleKind, puzzles } from "../src/content/puzzles";
const path = "src/content/journey-v1.json";
const manifest = JSON.parse(readFileSync(path, "utf8")) as {
  stages: { id: number; questionIds: string[] }[];
};
const wanted = (stage: number) =>
  stage < 25 ? "easy" : stage < 65 ? "medium" : "hard";
const left = [...puzzles];
const take = (kind: "order" | "match", level: string, used: Set<string>) => {
  const fit = left.filter((p) => p.kind === kind);
  const fresh = (p: (typeof left)[number]) => !used.has(p.question);
  const next =
    fit.find((p) => p.difficulty === level && fresh(p)) ??
    fit.find((p) => p.difficulty === "medium" && fresh(p)) ??
    fit.find(fresh) ??
    fit[0]!;
  left.splice(left.indexOf(next), 1);
  used.add(next.question);
  return next.id;
};
for (const stage of manifest.stages) {
  if (stage.id % 10 !== 9 || stage.questionIds.some(puzzleKind)) continue;
  const used = new Set<string>();
  [0, 2, 4, 6, 7, 9].forEach((slot, i) => {
    stage.questionIds[slot] = take(
      i % 2 ? "order" : "match",
      wanted(stage.id),
      used,
    );
  });
}
writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${puzzles.length - left.length} placed, ${left.length} spare`);
