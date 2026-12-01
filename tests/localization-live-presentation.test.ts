import test from "node:test";
import assert from "node:assert/strict";
import type { LiveRoom } from "../src/features/live/types";
import { questionsV74 } from "../src/content/questions/questions-v74";
import {
  localizeQuestion,
  TranslationUnavailable,
} from "../src/localization/questions/catalog";
import {
  localizedLiveQuestion,
  localizedLiveReview,
} from "../src/localization/questions/live-presentation";

function fixture() {
  const q = questionsV74.find((item) => item.id === "quran-001")!;
  const question = {
    id: q.id,
    version: q.version,
    prompt: q.question,
    options: [...q.options].reverse(),
  };
  const review = {
    correctOptionId: q.correctOptionId,
    explanation: q.explanation,
    sources: [...q.sources],
  };
  const room: LiveRoom = {
    id: "synthetic-room",
    contentScope: "bank-v74",
    code: "ABC234",
    hostId: "actor-a",
    state: "playing",
    phase: "answer",
    position: 1,
    revision: 1,
    serverNow: "2026-11-29T00:00:00Z",
    startAt: "2026-11-29T00:00:00Z",
    deadline: "2026-11-29T00:00:20Z",
    nextAt: "2026-11-29T00:00:25Z",
    expiresAt: "2026-11-29T00:30:00Z",
    settings: { topic: "mixed", level: "easy", count: 10, seconds: 20 },
    question,
    answer: null,
    review: null,
    players: [],
    reward: null,
    history: [],
  };
  return { q, question, review, room };
}

test("live prompts require the stored scope and exact source, retain option IDs and never add a key", () => {
  const { room, question } = fixture(),
    before = JSON.stringify(room);
  assert.equal(localizedLiveQuestion(room, question, "tr"), question);
  const shown = localizedLiveQuestion(room, question, "en");
  assert.deepEqual(
    Object.keys(shown).sort(),
    ["id", "version", "prompt", "options"].sort(),
  );
  assert.deepEqual(
    shown.options.map((o) => o.id),
    question.options.map((o) => o.id),
  );
  assert.notEqual(shown.prompt, question.prompt);
  for (const contentScope of [
    undefined,
    "bank-v73",
    "synthetic_test",
    "bank-v75",
  ])
    assert.throws(
      () =>
        localizedLiveQuestion({ ...room, contentScope }, question, "en", true),
      TranslationUnavailable,
    );
  for (const changed of [
    { ...question, version: question.version + 1 },
    { ...question, prompt: question.prompt + " altered" },
    {
      ...question,
      options: question.options.map((o, i) =>
        i === 0 ? { ...o, text: "altered" } : o,
      ),
    },
  ])
    assert.throws(
      () => localizedLiveQuestion(room, changed, "en", true),
      TranslationUnavailable,
    );
  assert.equal(JSON.stringify(room), before);
});

test("live explanations require the actual released current/history review; original records stay intact", () => {
  const { q, room, question, review } = fixture();
  assert.throws(
    () => localizedLiveReview(room, question, review, "en", true),
    TranslationUnavailable,
  );
  const revealed: LiveRoom = { ...room, phase: "reveal", review };
  const before = JSON.stringify(revealed);
  const shown = localizedLiveReview(revealed, question, review, "en", true);
  assert.equal(
    shown.explanation,
    localizeQuestion(q, "en", 74, true).explanation,
  );
  assert.equal(shown.correctOptionId, q.correctOptionId);
  assert.equal(shown.sources, review.sources);
  assert.equal(localizedLiveReview(revealed, question, review, "tr"), review);
  assert.deepEqual(
    localizedLiveReview(revealed, question, review, "en"),
    shown,
  );
  assert.throws(
    () => localizedLiveReview(revealed, { ...question }, review, "en", true),
    TranslationUnavailable,
  );
  const drifted = { ...review, explanation: review.explanation + " altered" };
  assert.throws(
    () =>
      localizedLiveReview(
        { ...revealed, review: drifted },
        question,
        drifted,
        "en",
        true,
      ),
    TranslationUnavailable,
  );
  const wrongKey = { ...review, correctOptionId: "not-the-original-key" };
  assert.throws(
    () =>
      localizedLiveReview(
        { ...revealed, review: wrongKey },
        question,
        wrongKey,
        "en",
        true,
      ),
    TranslationUnavailable,
  );
  const item = {
    ...review,
    question,
    position: 1,
    optionId: q.correctOptionId,
  };
  const completed: LiveRoom = {
    ...room,
    state: "completed",
    phase: "completed",
    history: [item],
  };
  assert.equal(
    localizedLiveReview(completed, question, item, "en", true).explanation,
    shown.explanation,
  );
  assert.throws(
    () => localizedLiveReview(completed, question, { ...item }, "en", true),
    TranslationUnavailable,
  );
  assert.throws(
    () =>
      localizedLiveReview(
        { ...completed, state: "playing" },
        question,
        item,
        "en",
        true,
      ),
    TranslationUnavailable,
  );
  assert.equal(JSON.stringify(revealed), before);
});

test("independent live players can have different questions; neither language releases a review before both finish", () => {
  const { room, question, review } = fixture();
  const waiting: LiveRoom = {
    ...room,
    pacingVersion: 1,
    phase: "waiting",
    question: null,
  };
  for (const language of ["tr", "en"] as const) {
    assert.throws(
      () => localizedLiveReview(waiting, question, review, language),
      TranslationUnavailable,
    );
    assert.throws(
      () =>
        localizedLiveReview(
          { ...room, pacingVersion: 1, phase: "reveal", review },
          question,
          review,
          language,
        ),
      TranslationUnavailable,
    );
  }
  const second = questionsV74.find((q) => q.id !== question.id)!;
  const nextQuestion = {
    id: second.id,
    version: second.version,
    prompt: second.question,
    options: [...second.options].reverse(),
  };
  const own = localizedLiveQuestion(
    { ...room, pacingVersion: 1, position: 2, question: nextQuestion },
    nextQuestion,
    "en",
  );
  const opponent = localizedLiveQuestion(
    { ...room, pacingVersion: 1 },
    question,
    "tr",
  );
  assert.equal(own.id, second.id);
  assert.deepEqual(
    own.options.map((o) => o.id),
    nextQuestion.options.map((o) => o.id),
  );
  assert.equal(opponent.id, question.id);
  const item = {
    ...review,
    question,
    position: 1,
    optionId: question.options[0]!.id,
  };
  const completed: LiveRoom = {
    ...waiting,
    state: "completed",
    phase: "completed",
    history: [item],
  };
  for (const language of ["tr", "en"] as const)
    assert.equal(
      localizedLiveReview(completed, question, item, language).correctOptionId,
      review.correctOptionId,
    );
});
