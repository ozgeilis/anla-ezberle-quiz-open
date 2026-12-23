import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import journey from "../src/content/journey-v1.json";
import { sourcePayload } from "../scripts/check-localization";
import { questionById } from "../src/content/questions";
import { questionActivity } from "../src/domain/journey/activities";
import { arabicMessages } from "../src/localization/ar-messages";
import {
  arabicEnabled,
  deviceLanguage,
  isLanguage,
  serverLanguage,
} from "../src/localization/language";
import { messages, type MessageKey } from "../src/localization/messages";
import {
  arabicTranslations,
  localizeQuestion,
} from "../src/localization/questions/catalog";

test("Arabic stays hidden unless a preview build asks for it", () => {
  assert.equal(arabicEnabled, false);
  assert.equal(deviceLanguage(["ar-SA"]), "en");
  assert.equal(isLanguage("ar"), false);
  assert.equal(serverLanguage("ar"), "en");
});
test("Arabic interface texts keep every placeholder", () => {
  const names = (s: string) =>
    [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const [key, value] of Object.entries(arabicMessages)) {
    assert(key in messages.en, `Unknown key ${key}`);
    assert(value!.trim(), key);
    assert.deepEqual(names(value!), names(messages.en[key as MessageKey]), key);
  }
});
test("Arabic questions are bound to the exact Turkish source and answer key", () => {
  assert.equal(
    new Set(arabicTranslations.map((r) => r.id)).size,
    arabicTranslations.length,
  );
  for (const row of arabicTranslations) {
    const source = questionById.get(row.id!)!;
    assert.equal(
      row.sourceSha256,
      createHash("sha256")
        .update(JSON.stringify(sourcePayload(source)))
        .digest("hex"),
      row.id,
    );
    assert.equal(new Set(row.options.map((o) => o.text)).size, 4, row.id);
    const local = localizeQuestion(source, "ar", 74);
    assert.equal(local.correctOptionId, source.correctOptionId);
    assert.match(local.question, /\p{Script=Arabic}/u);
  }
});

test("Arabic covers every question of the first ten stages", () => {
  const known = new Set(arabicTranslations.map((r) => r.id));
  for (const stage of journey.stages.slice(0, 10))
    for (const id of stage.questionIds)
      assert(id.startsWith("pz-") || known.has(id), id);
});
test("the letter stage is playable as letters in Arabic", () => {
  const played = journey.stages[6]!.questionIds.map((id, i) => {
    const q = localizeQuestion(questionById.get(id)!, "ar", 74);
    return questionActivity("word", i, {
      id,
      options: q.options.map((o) => o.text),
      correct: q.options.findIndex((o) => o.id === q.correctOptionId),
      explanation: q.explanation,
    });
  });
  assert.deepEqual(new Set(played), new Set(["word"]));
});
