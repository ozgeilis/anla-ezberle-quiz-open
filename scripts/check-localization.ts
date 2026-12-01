import readiness from "../src/localization/readiness.json";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { questionsV74 } from "../src/content/questions/questions-v74";
import type { Question } from "../src/content/questions/model";
import {
  englishTranslations,
  englishSampleTranslations,
  isEnglishContentReviewed,
} from "../src/localization/questions/catalog";
import { messages } from "../src/localization/messages";
import {
  auditEditorialReview,
  auditFullContentReview,
  auditPublicationApproval,
} from "./editorial-review";

export function sourcePayload(q: Question) {
  return {
    id: q.id,
    version: q.version,
    categoryId: q.categoryId,
    difficulty: q.difficulty,
    question: q.question,
    options: q.options,
    correctOptionId: q.correctOptionId,
    explanation: q.explanation,
    sources: q.sources,
  };
}
export function auditTranslations() {
  auditFullContentReview(englishTranslations);
  auditPublicationApproval(englishTranslations);
  const bank = new Map(questionsV74.map((q) => [q.id, q]));
  assert.equal(bank.size, 3_000);
  assert.equal(
    new Set(englishTranslations.map((row) => row.id)).size,
    englishTranslations.length,
  );
  const counts: Record<string, Record<string, number>> = {};
  const sampleCounts: Record<string, Record<string, number>> = {};
  for (const row of englishSampleTranslations) {
    const q = bank.get(row.id)!;
    sampleCounts[q.categoryId] ??= {};
    sampleCounts[q.categoryId]![q.difficulty] =
      (sampleCounts[q.categoryId]![q.difficulty] ?? 0) + 1;
  }
  const batches: Record<
    string,
    { questionIds: string[]; releaseApproved: number }
  > = {};
  const editorialFlags: { id: string; note: string }[] = [];
  let approved = 0;
  for (const row of englishTranslations) {
    const source = bank.get(row.id);
    assert(source, `Unknown ID ${row.id}`);
    assert.equal(row.bankVersion, 74);
    assert.equal(
      row.questionVersion,
      source.version,
      `Version drift ${row.id}`,
    );
    const digest = createHash("sha256")
      .update(JSON.stringify(sourcePayload(source)))
      .digest("hex");
    assert.equal(row.sourceSha256, digest, `Frozen source drift ${row.id}`);
    assert(
      row.question.trim() && row.explanation.trim(),
      `Empty translation ${row.id}`,
    );
    assert.equal(row.options.length, 4);
    assert.equal(new Set(row.options.map((o) => o.id)).size, 4);
    assert.deepEqual(
      row.options.map((o) => o.id),
      source.options.map((o) => o.id),
      `Option identity/order drift ${row.id}`,
    );
    assert(row.options.every((o) => o.text.trim()));
    assert.equal(
      new Set(row.options.map((o) => o.text.trim().toLowerCase())).size,
      4,
      `Duplicate distractor ${row.id}`,
    );
    assert(
      row.options.some((o) => o.id === source.correctOptionId),
      `Missing answer ID ${row.id}`,
    );
    counts[source.categoryId] ??= {};
    counts[source.categoryId]![source.difficulty] =
      (counts[source.categoryId]![source.difficulty] ?? 0) + 1;
    const batchId = row.batchId ?? `initial-sample-${source.categoryId}`;
    const batch = (batches[batchId] ??= {
      questionIds: [],
      releaseApproved: 0,
    });
    batch.questionIds.push(row.id);
    if (row.review.editorialNote)
      editorialFlags.push({ id: row.id, note: row.review.editorialNote });
    if (row.reviewStatus === "approved" && row.review.releaseApproved) {
      ++approved;
      ++batch.releaseApproved;
    }
  }
  assert.deepEqual(
    Object.keys(messages.en).sort(),
    Object.keys(messages.tr).sort(),
  );
  for (const key of Object.keys(messages.tr) as (keyof typeof messages.tr)[]) {
    assert(messages.en[key].trim());
    const parameters = (s: string) =>
      [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(
      parameters(messages.en[key]),
      parameters(messages.tr[key]),
      `Parameter mismatch ${key}`,
    );
  }
  return {
    turkishQuestions: bank.size,
    englishDrafts: englishTranslations.length,
    initialSampleDrafts: englishSampleTranslations.length,
    sourceFingerprintAndOptionIdentityValidated: englishTranslations.length,
    sourceComparedByAgent: englishTranslations.filter(
      (row) => row.review.sourceCompared,
    ).length,
    englishContentReviewed: englishTranslations.filter(isEnglishContentReviewed)
      .length,
    independentlyExpertApproved: englishTranslations.filter(
      (row) => row.review.independentExpertApproved,
    ).length,
    releaseApprovedEnglishQuestions: approved,
    remainingToTranslate: bank.size - englishTranslations.length,
    translatedUiKeys: Object.keys(messages.en).length,
    batches,
    editorialFlags,
    ...auditEditorialReview(englishTranslations),
    categoryAndDifficultySample: sampleCounts,
    categoryAndDifficultyAllDrafts: counts,
    fullEnglishReady:
      approved === bank.size && Object.values(readiness).every(Boolean),
    integrationReadiness: readiness,
    note: "Structural checks do not establish semantic or religious correctness. Content review is agent source/meaning comparison, not independent expert approval. Unreviewed drafts are rejected; publication acceptance remains separate.",
  };
}
if (process.argv[1]?.endsWith("check-localization.ts")) {
  const report = auditTranslations();
  if (process.argv.includes("--write"))
    writeFileSync(
      "docs/localization-20261129/translation-status.json",
      JSON.stringify(report, null, 2) + "\n",
    );
  console.log(JSON.stringify(report, null, 2));
  if (process.argv.includes("--release") && !report.fullEnglishReady) {
    console.error(
      "ENGLISH_RELEASE_BLOCKED: all 3000 translations must be complete and approved; the full UI acceptance is also required.",
    );
    process.exitCode = 1;
  }
}
