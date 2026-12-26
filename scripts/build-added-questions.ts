// Turns docs/sorular/yeni-*.txt into src/content/added/added-v1.json.
// IDs follow the order of the questions and are permanent: only add at the end.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { hashText } from "../src/domain/journey/activities";
const folder = "docs/sorular";
const categories = { q: "quran", p: "prophets", h: "history", g: "general" };
const levels = { e: "easy", m: "medium", h: "hard" };
const lines = readdirSync(folder)
  .filter((name) => /^yeni-\d+\.txt$/.test(name))
  .sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)))
  .flatMap((name) => readFileSync(`${folder}/${name}`, "utf8").split("\n"))
  .filter((line) => line && !line.startsWith("//"));
assert.equal(lines.length % 4, 0);
const seen = new Set<string>();
const rows = Array.from({ length: lines.length / 4 }, (_, n) => {
  const id = `nq-${String(n + 1).padStart(4, "0")}`;
  const [head, ...texts] = lines.slice(n * 4, n * 4 + 4);
  assert(/^[emh] [qphg]$/.test(head!), `${id}: ${head}`);
  // The right answer is written first; its place on screen carries no hint.
  const order = [0, 1, 2, 3]
    .map((i) => ({ i, rank: hashText(`order:${id}:${i}`) }))
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.i);
  const [tr, en, az] = texts.map((text) => {
    const [question, options, explanation, ...rest] = text.split("|");
    const list = options?.split(";") ?? [];
    assert(question && explanation && !rest.length, `${id}: ${text}`);
    assert(list.length === 4 && new Set(list).size === 4, `${id}: ${text}`);
    return [question, explanation, ...order.map((i) => list[i]!)];
  });
  assert(!seen.has(tr![0]!), `${id} repeats a question`);
  seen.add(tr![0]!);
  return {
    id,
    category: categories[head![2] as keyof typeof categories],
    level: levels[head![0] as keyof typeof levels],
    correct: order.indexOf(0),
    tr,
    en,
    az,
  };
});
writeFileSync(
  "src/content/added/added-v1.json",
  JSON.stringify(rows, null, 1) + "\n",
);
console.log(`${rows.length} added questions`);
