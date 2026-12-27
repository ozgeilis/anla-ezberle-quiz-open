import assert from "node:assert/strict";
import test from "node:test";
import { arabicTexts } from "../src/content/ar";
import { puzzles } from "../src/content/puzzles";
import { journeyQuestion } from "../src/content/puzzles/lookup";
import { createSession, type GameRecord } from "../src/domain/game/engine";
import { questionActivity } from "../src/domain/journey/activities";
import { JOURNEY_SIZE, journeyStage } from "../src/domain/journey/catalog";
import { rescueQuestion } from "../src/domain/journey/rescue";
import { arabicMessages } from "../src/localization/ar-messages";
import {
  deviceLanguage,
  isLanguage,
  resolveLanguage,
  serverLanguage,
} from "../src/localization/language";
import { messages, type MessageKey } from "../src/localization/messages";
import { localizeQuestion } from "../src/localization/questions/catalog";

test("an Arabic phone opens in Arabic and the choice can be saved", () => {
  assert.equal(deviceLanguage(["ar-SA"]), "ar");
  assert.equal(deviceLanguage(["ar-EG", "en-US"]), "ar");
  assert.equal(isLanguage("ar"), true);
  assert.equal(resolveLanguage("tr", ["ar-SA"]), "tr");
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
const stages = Array.from({ length: JOURNEY_SIZE }, (_, i) => i + 1);
test("every journey question and puzzle can be asked in Arabic", () => {
  for (const id of stages.flatMap((n) => journeyStage(n)!.questionIds)) {
    const q = journeyQuestion(id)!;
    const local = localizeQuestion(q, "ar", 74);
    assert.match(local.question, /\p{Script=Arabic}/u, id);
    assert.equal(new Set(local.options.map((o) => o.text)).size, 4, id);
    assert.equal(local.correctOptionId, q.correctOptionId);
    assert.deepEqual(
      local.options.map((o) => o.id),
      q.options.map((o) => o.id),
    );
  }
  for (const puzzle of puzzles)
    assert.equal(new Set(puzzle.locales.ar.options).size, 4, puzzle.id);
});
test("Arabic questions keep the numbers in their options and hold no Latin", () => {
  const numbers = (text: string) => (text.match(/\d+/g) ?? []).sort();
  for (const [id, own] of arabicTexts) {
    const q = journeyQuestion(id);
    assert(q, id);
    assert.equal(own.options.length, 4, id);
    assert.equal(new Set(own.options).size, 4, id);
    q.options.forEach((option, i) =>
      assert.deepEqual(numbers(own.options[i]!), numbers(option.text), id),
    );
    for (const text of [own.question, own.explanation, ...own.options]) {
      assert(text.trim(), id);
      assert.doesNotMatch(text, /[A-Za-zĞğİıŞş]/u, id);
    }
  }
});
test("Arabic rounds draw only questions that exist in Arabic", () => {
  for (let i = 0; i < 20; i++)
    for (const options of [
      { quickPlay: true },
      { journeyStage: 1 },
      { activity: "word" as const },
      { activity: "blank" as const },
      { activity: "truefalse" as const },
      { activity: "puzzle" as const },
    ])
      for (const id of createSession("mixed", undefined, 1000 + i, {
        ...options,
        language: "ar",
      }).questionIds)
        assert.match(
          localizeQuestion(journeyQuestion(id)!, "ar", 74).question,
          /\p{Script=Arabic}/u,
          id,
        );
});
test("the last chance has an Arabic question on every stage", () => {
  const first = createSession("mixed", undefined, 1_800_000_000_000, {
    journeyStage: 1,
    timed: true,
    language: "ar",
  });
  for (const stage of stages) {
    const game = {
      ...first,
      id: `rescue-${stage}`,
      questionIds: journeyStage(stage)!.questionIds,
      journey: { ...first.journey!, stage },
      completedAt: first.startedAt,
    } as unknown as GameRecord;
    const question = rescueQuestion(game, [], "production", "ar");
    assert(question, `stage ${stage}`);
    assert.match(
      localizeQuestion(question, "ar", 74).question,
      /\p{Script=Arabic}/u,
    );
  }
});
test("letter and fill-in stages stay playable in Arabic", () => {
  const playable = (stage: number, activity: "word" | "blank") =>
    journeyStage(stage)!.questionIds.filter((id) => {
      const q = localizeQuestion(journeyQuestion(id)!, "ar", 74);
      return (
        questionActivity(activity, 0, {
          id: q.id,
          options: q.options.map((o) => o.text),
          correct: q.options.findIndex((o) => o.id === q.correctOptionId),
          explanation: q.explanation,
        }) === activity
      );
    }).length;
  for (const n of stages) {
    if (n % 10 === 7) assert(playable(n, "word") >= 3, `letters ${n}`);
    if (n % 10 === 3) assert(playable(n, "blank") >= 3, `blanks ${n}`);
  }
});
