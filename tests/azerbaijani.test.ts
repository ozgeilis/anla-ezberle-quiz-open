import assert from "node:assert/strict";
import test from "node:test";
import { azerbaijaniText } from "../src/content/az";
import { availableQuestions, stageBank } from "../src/content/play";
import { puzzles } from "../src/content/puzzles";
import { journeyQuestion } from "../src/content/puzzles/lookup";
import { easyQuestions } from "../src/content/easy";
import { playableQuestions, questions } from "../src/content/questions";
import { createSession, type GameRecord } from "../src/domain/game/engine";
import { letterPuzzle, upper } from "../src/domain/journey/activities";
import { JOURNEY_SIZE, journeyStage } from "../src/domain/journey/catalog";
import { rescueQuestion } from "../src/domain/journey/rescue";
import { azerbaijaniMessages } from "../src/localization/az-messages";
import {
  deviceLanguage,
  isLanguage,
  messageLanguage,
  serverLanguage,
} from "../src/localization/language";
import {
  messages,
  translate,
  type MessageKey,
} from "../src/localization/messages";
import { localizeQuestion } from "../src/localization/questions/catalog";

/** Everyday Turkish words that Azerbaijani writes differently. */
const turkish =
  /(^|[\s“(])(ve|için|hangi|hangisi|hangisidir|nedir\?|kaç|kaçtır|değil|değildir|olarak ne denir|Hz\. Muhammed|namazı kılınır)(?=[\s,.?!”)]|$)/u;
const values = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

test("an Azerbaijani phone opens in Azerbaijani; its notifications and e-mails are Azerbaijani", () => {
  assert.equal(deviceLanguage(["az-Latn-AZ", "ru-RU"]), "az");
  assert(isLanguage("az"));
  assert.equal(serverLanguage("az"), "tr");
  assert.equal(messageLanguage("az"), "az");
});

test("the Azerbaijani interface keeps every value and has no Turkish left", () => {
  const demo =
    /^(demo\.|quiz\.(demo|empty\.demo|announce\.demo|feedback\.demo|leave\.demo))/;
  for (const key of Object.keys(messages.tr) as MessageKey[]) {
    const own = azerbaijaniMessages[key];
    if (own === undefined) {
      assert(demo.test(key), `${key} has no Azerbaijani text`);
      continue;
    }
    assert.deepEqual(values(own), values(messages.tr[key]), key);
    assert.doesNotMatch(own, turkish, key);
    assert.equal(translate("az", key), own);
  }
});

test("every journey question and puzzle can be asked in Azerbaijani", () => {
  const stages = Array.from({ length: JOURNEY_SIZE }, (_, i) => i + 1);
  for (const id of stages.flatMap((n) => journeyStage(n)!.questionIds)) {
    const q = journeyQuestion(id)!;
    const local = localizeQuestion(q, "az", 74);
    assert.notEqual(local.question, q.question, id);
    assert.equal(new Set(local.options.map((o) => o.text)).size, 4, id);
    assert.equal(local.correctOptionId, q.correctOptionId);
    assert.deepEqual(
      local.options.map((o) => o.id),
      q.options.map((o) => o.id),
    );
  }
  for (const puzzle of puzzles)
    assert.equal(new Set(puzzle.locales.az.options).size, 4, puzzle.id);
});

test("translated questions keep their numbers and carry no Turkish", () => {
  const numbers = (text: string) =>
    [...new Set(text.match(/\d+/g) ?? [])].sort();
  let checked = 0;
  for (const q of [...easyQuestions, ...questions]) {
    const own = azerbaijaniText(q.id);
    if (!own) continue;
    checked++;
    assert.equal(own.options.length, 4, q.id);
    assert.equal(new Set(own.options).size, 4, q.id);
    q.options.forEach((option, i) =>
      assert.deepEqual(numbers(own.options[i]!), numbers(option.text), q.id),
    );
    for (const text of [own.question, own.explanation, ...own.options]) {
      assert(text.trim(), q.id);
      assert.doesNotMatch(text, turkish, `${q.id}: ${text}`);
    }
  }
  assert(checked > 1200);
});

test("Azerbaijani rounds draw only questions that exist in Azerbaijani", () => {
  const all = stageBank("production", "az");
  assert(all.length > 1200);
  assert(all.every((q) => azerbaijaniText(q.id)));
  assert.equal(stageBank("production", "tr").length > all.length, true);
  assert(availableQuestions.length > 2000);
  for (let i = 0; i < 20; i++)
    for (const options of [
      { quickPlay: true },
      { journeyStage: 1 },
      { activity: "word" as const },
      { activity: "puzzle" as const },
    ])
      for (const id of createSession("mixed", undefined, 1000 + i, {
        ...options,
        language: "az",
      }).questionIds) {
        const q = journeyQuestion(id)!;
        assert.notEqual(localizeQuestion(q, "az", 74).question, q.question);
      }
});

test("every question an online game can ask has an Azerbaijani text", () => {
  // Left out on purpose: it is about Azerbaijan itself, or differs by school.
  const kept = new Set(["ez-0641", "ez-0697"]);
  for (const q of [...availableQuestions, ...playableQuestions("production")])
    assert(azerbaijaniText(q.id) || kept.has(q.id), q.id);
});

test("letter puzzles use Azerbaijani letters and capitals", () => {
  assert.equal(upper("Əlif ı i", "az"), "ƏLİF I İ");
  const puzzle = letterPuzzle(
    {
      id: "x",
      options: ["Səcdə", "Rüku", "Qiyam", "Dua"],
      correct: 0,
      explanation: "",
    },
    "az",
  );
  assert.equal(puzzle.answer.join(""), "SƏCDƏ");
  assert(puzzle.tiles.every((tile) => /^[A-ZƏĞÇÖÜŞİI]$/u.test(tile)));
});

test("the last chance has an Azerbaijani question on every stage", () => {
  const first = createSession("mixed", undefined, 1_800_000_000_000, {
    journeyStage: 1,
    timed: true,
    language: "az",
  });
  for (let stage = 1; stage <= JOURNEY_SIZE; stage++) {
    const game = {
      ...first,
      id: `rescue-${stage}`,
      questionIds: journeyStage(stage)!.questionIds,
      journey: { ...first.journey!, stage },
      completedAt: first.startedAt,
    } as unknown as GameRecord;
    const question = rescueQuestion(game, [], "production", "az");
    assert(question, `stage ${stage}`);
    const own = localizeQuestion(question, "az", 74).question;
    assert.doesNotMatch(own, turkish, question.id);
  }
});
