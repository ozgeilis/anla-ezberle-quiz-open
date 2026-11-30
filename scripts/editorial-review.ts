import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import review from "../docs/localization-20261129/editorial-review.json";
import type { QuestionTranslation } from "../src/localization/questions/catalog";

/** Content hashes bind a comparison to the actual English revision reviewed. */
export function auditEditorialReview(rows: readonly QuestionTranslation[]) {
  const notes = new Map(
    rows.filter((r) => r.review.editorialNote).map((r) => [r.id, r]),
  );
  const assessed = new Set<string>();
  for (const entry of review.rows) {
    const row = notes.get(entry.id);
    assert(row, `Editorial record missing: ${entry.id}`);
    assert(!assessed.has(entry.id), `Duplicate editorial review: ${entry.id}`);
    assert.equal(entry.sourceSha256, row.sourceSha256);
    const payload = {
      id: row.id,
      bankVersion: row.bankVersion,
      questionVersion: row.questionVersion,
      sourceSha256: row.sourceSha256,
      question: row.question,
      options: row.options,
      explanation: row.explanation,
    };
    assert.equal(
      createHash("sha256").update(JSON.stringify(payload)).digest("hex"),
      entry.englishSha256,
      `Editorial review is stale: ${row.id}`,
    );
    assert.equal(entry.originalNote, row.review.editorialNote);
    assessed.add(entry.id);
  }
  return {
    editorialNotesAssessed: assessed.size,
    editorialNotesNotYetAssessed: notes.size - assessed.size,
    editorialCorrections: review.rows.filter(
      (r) => r.assessment === "corrected",
    ).length,
    editorialNativeAcceptancePending: review.rows.filter(
      (r) => r.nativeAcceptancePending,
    ).length,
  };
}
