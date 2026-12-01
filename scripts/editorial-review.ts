import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import review from "../docs/localization-20261129/editorial-review.json";
import fullReview from "../docs/localization-20261129/content-review.json";
import publication from "../docs/localization-20261129/PUBLICATION-CONTENT-ACCEPTANCE-20261201.json";
import native from "../docs/localization-20261129/INDEPENDENT-NATIVE-ACCEPTANCE-20261201.json";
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

export function auditFullContentReview(rows: readonly QuestionTranslation[]) {
  // This historical content comparison never claimed publication or expert sign-off.
  assert.equal(fullReview.releaseApproval, false);
  assert.equal(fullReview.independentExpertApproval, false);
  assert.equal(fullReview.rows.length, 3000);
  const accepted = new Map(fullReview.rows.map((r) => [r.id, r]));
  assert.equal(accepted.size, 3000);
  for (const row of rows) {
    const prior = accepted.get(row.id);
    assert(prior, `No content comparison: ${row.id}`);
    const payload = {
      id: row.id,
      bankVersion: row.bankVersion,
      questionVersion: row.questionVersion,
      sourceSha256: row.sourceSha256,
      question: row.question,
      options: row.options,
      explanation: row.explanation,
    };
    assert.equal(prior.sourceSha256, row.sourceSha256);
    assert.equal(
      createHash("sha256").update(JSON.stringify(payload)).digest("hex"),
      prior.englishSha256,
      `Content review is stale: ${row.id}`,
    );
  }
}

/** Bind publication metadata to the exact reviewed payloads and recorded QA. */
export function auditPublicationApproval(rows: readonly QuestionTranslation[]) {
  if (!rows.some((row) => row.review.releaseApproved)) return;
  assert.equal(publication.acceptedForApplicationPublication, true);
  assert.equal(publication.contentRows, 3000);
  assert.equal(publication.questionOrOptionOrExplanationTextChanged, false);
  assert.equal(publication.questionIdsOrAnswerKeysChanged, false);
  assert.equal(publication.unclaimedCoverage.independentExpertApproval, false);
  assert.equal(publication.unclaimedCoverage.voiceOver, false);
  assert.equal(
    publication.externalPublication.mainMergeApprovedByThisRecord,
    false,
  );
  assert.equal(native.devices.iphone.installed, true);
  assert.equal(native.devices.android.installed, true);
  assert.equal(
    native.game.serverObservedPhoneFinishedWhileOpponentStillPlaying,
    true,
  );
  assert.equal(native.game.canonicalServerGradesVerified, true);
  assert.equal(native.game.priorLiveRewardsAndAsyncScoresPreserved, true);
  const payloads = [...rows]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((row) => ({
      id: row.id,
      bankVersion: row.bankVersion,
      questionVersion: row.questionVersion,
      sourceSha256: row.sourceSha256,
      question: row.question,
      options: row.options,
      explanation: row.explanation,
    }));
  assert.equal(
    createHash("sha256").update(JSON.stringify(payloads)).digest("hex"),
    publication.reviewedPayloadsSha256,
    "Publication acceptance is stale: reviewed English payload changed",
  );
}
