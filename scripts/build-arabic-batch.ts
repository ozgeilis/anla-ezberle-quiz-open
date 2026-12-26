// Turns a reviewed "id|question|o1|o2|o3|o4|explanation" sheet into a batch
// bound to the exact Turkish source, so a later source edit is detected.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { questionById } from "../src/content/questions";
import { sourcePayload } from "./check-localization";
const [sheet, target] = process.argv.slice(2);
const rows = readFileSync(sheet!, "utf8")
  .trim()
  .split("\n")
  .map((line) => {
    const [id, question, o1, o2, o3, o4, explanation, extra] = line.split("|");
    const source = questionById.get(id!);
    assert(source && explanation && extra === undefined, `Bad row: ${id}`);
    const text = { o1, o2, o3, o4 } as Record<string, string | undefined>;
    return {
      id,
      bankVersion: 74,
      questionVersion: source.version,
      sourceSha256: createHash("sha256")
        .update(JSON.stringify(sourcePayload(source)))
        .digest("hex"),
      question,
      options: source.options.map((o) => {
        assert(text[o.id], `${id}: ${o.id}`);
        return { id: o.id, text: text[o.id] };
      }),
      explanation,
      reviewStatus: "draft",
    };
  });
writeFileSync(target!, JSON.stringify(rows, null, 2) + "\n");
console.log(`${rows.length} rows`);
