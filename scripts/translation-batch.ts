// Export frozen source for the next editorial batch; never manufacture translations.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { questionsV74 } from "../src/content/questions/questions-v74";
import type { CategoryId } from "../src/content/questions/model";
import { englishTranslations } from "../src/localization/questions/catalog";
import { sourcePayload } from "./check-localization";
export function nextTranslationBatch(category: CategoryId, limit = 20) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 80)
    throw new Error("Batch size must be 1–80");
  const existing = new Set(englishTranslations.map((row) => row.id));
  const selected = questionsV74
    .filter((q) => q.categoryId === category && !existing.has(q.id))
    .slice(0, limit);
  return selected.map((q) => ({
    bankVersion: 74,
    sourceSha256: createHash("sha256")
      .update(JSON.stringify(sourcePayload(q)))
      .digest("hex"),
    canonicalSource: sourcePayload(q),
  }));
}
if (process.argv[1]?.endsWith("translation-batch.ts")) {
  const [category, output] = process.argv.slice(2);
  if (
    !category ||
    !["quran", "prophets", "history", "general"].includes(category) ||
    !output
  )
    throw new Error(
      "Usage: tsx scripts/translation-batch.ts <quran|prophets|history|general> <output.json>",
    );
  const records = nextTranslationBatch(category as CategoryId);
  writeFileSync(
    output,
    JSON.stringify(
      {
        status: "source export, not an English translation",
        category,
        count: records.length,
        records,
      },
      null,
      2,
    ) + "\n",
    { flag: "wx" },
  );
  console.log(
    `Exported ${records.length} source records; existing drafts are excluded and no existing file was overwritten.`,
  );
}
