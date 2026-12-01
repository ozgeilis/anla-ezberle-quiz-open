import assert from "node:assert/strict";
import test from "node:test";
import {
  auditEditorialReview,
  auditFullContentReview,
} from "../scripts/editorial-review";
import { englishTranslations } from "../src/localization/questions/catalog";
import { questionsV74 } from "../src/content/questions/questions-v74";

test("editorial acceptance cannot survive a later unreviewed change to meaning or options", () => {
  const result = auditEditorialReview(englishTranslations);
  assert.equal(result.editorialNotesNotYetAssessed, 0);
  assert.equal(result.editorialNotesAssessed, 195);
  const changed = englishTranslations.map((r) =>
    r.id === "new74-prophets-318"
      ? { ...r, explanation: "The old condition applies in every case today." }
      : r,
  );
  assert.throws(() => auditEditorialReview(changed), /review is stale/);
  auditFullContentReview(englishTranslations);
  assert.throws(
    () => auditFullContentReview(changed),
    /Content review is stale/,
  );
});

test("the specialist compiler titles keep four distinct concepts without an added English numerical clue", () => {
  const original = questionsV74.find((q) => q.id === "q68-sitte-eser")!;
  const english = englishTranslations.find((q) => q.id === original.id)!;
  assert.equal(original.correctOptionId, "o1");
  assert.deepEqual(
    english.options.map((o) => o.id),
    original.options.map((o) => o.id),
  );
  assert.equal(new Set(english.options.map((o) => o.text)).size, 4);
  assert(!/Six Books|Six Imams/.test(english.question));
  assert(english.explanation.includes("Six Imams"));
});
