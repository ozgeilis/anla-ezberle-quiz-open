// Turns docs/easy/questions.txt + pools.txt into src/content/easy/easy-v1.json.
// Row: id|category|question|answer|explanation|English question|[English answer]|English explanation
// Answer is "right;wrong;wrong;wrong", or "#pool:Right[!Excluded…]" which takes
// its wrong options, and its English names, from the pool of the same kind.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { questionById } from "../src/content/questions";
import { hashText } from "../src/domain/journey/activities";
const read = (name: string) =>
  readFileSync(`docs/easy/${name}`, "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("//"));
const pools = new Map(
  read("pools.txt").map((line) => {
    const [name, ...entries] = line.split("|");
    return [name!, entries.map((e) => e.split("=") as [string, string])];
  }),
);
const categories = { q: "quran", p: "prophets", h: "history", g: "general" };
const shuffled = <T>(list: readonly T[], key: string) =>
  list
    .map((value, i) => ({ value, rank: hashText(`${key}:${i}`) }))
    .sort((a, b) => a.rank - b.rank)
    .map((e) => e.value);
const same = new Map(
  read("same-as.txt").map((line) => line.split("=") as [string, string]),
);
const ids = new Set<string>();
const rows = read("questions.txt").map((line) => {
  const cells = line.split("|");
  const [id, category, question, answer, explanation, enQuestion] = cells;
  assert(/^ez-\d{4}$/.test(id!) && !ids.has(id!), line);
  ids.add(id!);
  let tr: string[], en: string[], enExplanation: string;
  if (answer!.startsWith("#")) {
    assert.equal(cells.length, 7, line);
    enExplanation = cells[6]!;
    const [pool, names] = answer!.slice(1).split(":") as [string, string];
    const [right, ...excluded] = names.split("!");
    const all = pools.get(pool)!;
    const own = all.find(([name]) => name === right);
    assert(own, `${id}: ${right} is not in ${pool}`);
    const others = all.filter(([n]) => n !== right && !excluded.includes(n));
    const picked = [own, ...shuffled(others, id!).slice(0, 3)];
    tr = picked.map((p) => p[0]);
    en = picked.map((p) => p[1]);
  } else {
    assert.equal(cells.length, 8, line);
    enExplanation = cells[7]!;
    tr = answer!.split(";");
    en = cells[6]!.split(";");
  }
  for (const list of [tr, en])
    assert(list.length === 4 && new Set(list).size === 4, line);
  // The right answer sits in a stable place that carries no hint.
  const order = shuffled([0, 1, 2, 3], `order:${id}`);
  return {
    id,
    category: categories[category as keyof typeof categories],
    concept: same.has(id!)
      ? questionById.get(same.get(id!)!)!.conceptGroup
      : id,
    correct: order.indexOf(0),
    tr: [question, explanation, ...order.map((i) => tr[i])],
    en: [enQuestion, enExplanation, ...order.map((i) => en[i])],
  };
});
writeFileSync(
  "src/content/easy/easy-v1.json",
  JSON.stringify(rows, null, 1) + "\n",
);
console.log(`${rows.length} easy questions`);
