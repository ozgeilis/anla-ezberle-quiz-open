import test from "node:test";
import assert from "node:assert/strict";
import manifest from "../src/content/journey-v1.json";
import { isRetired } from "../src/content/retired";
import { puzzleKind } from "../src/content/puzzles";
import { journeyQuestion } from "../src/content/puzzles/lookup";
import { questionById, questions } from "../src/content/questions";
import { gameQuestion } from "../src/content/questions/registry";
import { localizedGameQuestion } from "../src/localization/questions/game-presentation";
import {
  createSession,
  answerQuestion,
  advanceQuestion,
  expireQuestion,
  finishSession,
  selectionConceptKeys,
  type GameRecord,
} from "../src/domain/game/engine";
import { journeyProgress, journeyStars } from "../src/domain/journey/progress";
import { journeyStage } from "../src/domain/journey/catalog";
import {
  emptyData,
  appendGame,
  parseData,
  validRecord,
} from "../src/storage/schema";
import { progress } from "../src/domain/scoring/progress";
import { createRoundEndAdBreak } from "../src/features/ads/roundCompletion";
import { defaultAdPreferences } from "../src/features/ads/adPolicy";
const at = 1_800_000_000_000;
function complete(
  stage: number,
  history: readonly GameRecord[] = [],
  correct = 10,
  timeout = false,
) {
  let now = at + history.length * 500_000;
  let s = createSession("mixed", undefined, now, {
    journeyStage: stage,
    history,
    timed: true,
  });
  for (let i = 0; i < 10; i++) {
    const q = gameQuestion(s, s.questionIds[i]!)!;
    s =
      timeout && i === 9
        ? expireQuestion(s, now + 20_000)
        : answerQuestion(
            s,
            i < correct ? q.correct : (q.correct + 1) % 4,
            now + 1000,
          );
    if (i < 9) {
      now += 25_000;
      s = advanceQuestion(s, now);
    }
  }
  return finishSession(s);
}
test("150 distinct, independent stages start gently and grow harder", () => {
  assert.equal(questions.length, 3000);
  assert.equal(manifest.version, 1);
  assert.equal(manifest.stages.length, 150);
  const all = manifest.stages.flatMap((s) => s.questionIds);
  assert.equal(new Set(all).size, 1500);
  assert.equal(all.filter(puzzleKind).length, 150);
  assert(!all.some(isRetired));
  for (const [i, s] of manifest.stages.entries()) {
    assert.equal(s.id, i + 1);
    assert.equal(s.chapter, Math.floor(i / 10) + 1);
    assert.equal(s.questionIds.length, 10);
    const keys = s.questionIds.flatMap((id) => {
      const q = journeyQuestion(id)!;
      if (questionById.has(id)) assert.equal(q.reviewStatus, "approved");
      return selectionConceptKeys(q);
    });
    assert.equal(keys.length, new Set(keys).size);
    const level = (d: string) =>
      s.questionIds.filter((id) => journeyQuestion(id)!.difficulty === d)
        .length;
    // New everyday questions and easy puzzles: at least half up to stage 50.
    if (s.id <= 50) {
      assert(
        s.questionIds.filter((id) => !questionById.has(id)).length >= 5,
        `stage ${s.id}`,
      );
      assert.equal(level("hard"), 0, `stage ${s.id}`);
    }
    // Past the hundredth: harder than the start, but never a wall.
    if (s.id > 100 && s.id % 10 !== 9) {
      assert(level("hard") >= 1 && level("hard") <= 2, `stage ${s.id}`);
      assert(level("easy") >= 4, `stage ${s.id}`);
    }
    if (s.id <= 20) assert.equal(level("easy"), 10, `stage ${s.id}`);
  }
  assert.equal(journeyStage(0), undefined);
  assert.equal(journeyStage(151), undefined);
  assert.equal(journeyStage(NaN), undefined);
});
test("stars use accuracy boundaries; failed stages stay locked and invalid modes cannot bypass the route", () => {
  assert.deepEqual(
    [0, 5, 6, 7, 8, 9, 10].map(journeyStars),
    [0, 0, 1, 1, 2, 2, 3],
  );
  const failed = complete(1, [], 5);
  assert.ok(validRecord(failed));
  assert.equal(journeyProgress([failed]).unlocked, 1);
  for (const stage of [0, 2, 150, 151, NaN, 1.5])
    assert.throws(() =>
      createSession("mixed", undefined, at, { journeyStage: stage }),
    );
  assert.throws(() =>
    createSession("daily", undefined, at, { journeyStage: 1 }),
  );
  assert.throws(() =>
    createSession("mixed", undefined, at, { journeyStage: 1, quickPlay: true }),
  );
});
test("all 150 stages complete through the real timed engine, survive parse, and retain TR/EN option/answer identity", () => {
  let data = emptyData();
  for (let stage = 1; stage <= 150; stage++) {
    const game = complete(stage, data.games);
    assert.ok(validRecord(game), `stage ${stage}`);
    for (const id of game.questionIds) {
      const tr = localizedGameQuestion(game, id, "tr")!,
        en = localizedGameQuestion(game, id, "en")!;
      assert.equal(tr.id, en.id);
      assert.equal(tr.correct, en.correct);
      assert.equal(en.options.length, 4);
      assert.ok(en.text);
    }
    data = appendGame(data, game);
  }
  const loaded = parseData(JSON.stringify(data));
  assert.deepEqual(loaded, data);
  assert.equal(journeyProgress(loaded.games).completed, 150);
  assert.equal(journeyProgress(loaded.games).stars, 450);
  assert.equal(journeyProgress(loaded.games).finished, true);
});
test("replay never downgrades stars, double completion is idempotent, and invalid metadata fails closed", () => {
  const best = complete(1),
    before = appendGame(emptyData(), best),
    raw = JSON.stringify(before);
  assert.equal(appendGame(before, best).games.length, 1);
  // A replayed stage asks ten new questions instead of the same ten.
  const replay = complete(1, before.games, 0),
    after = appendGame(before, replay);
  assert(!replay.questionIds.some((id) => best.questionIds.includes(id)));
  assert.equal(journeyProgress(after.games).best[1], 3);
  assert.equal(progress(after.games).xp, progress(before.games).xp);
  assert.equal(JSON.stringify(before), raw);
  assert.equal(
    validRecord({ ...best, journey: { version: 1, stage: 151 } }),
    false,
  );
  assert.equal(
    validRecord({ ...best, journey: { version: 2, stage: 1 } }),
    false,
  );
  assert.equal(
    validRecord({ ...best, questionIds: [...best.questionIds].reverse() }),
    false,
  );
});
test("old solo history and XP are byte-preserved when the first journey result is appended", () => {
  const game = complete(1),
    { journey: _, ...old } = game;
  const prior = { ...old, id: "quiz-prior-legacy-journey" };
  assert.ok(validRecord(prior));
  const data = appendGame(emptyData(), prior),
    bytes = JSON.stringify(data.games[0]),
    earned = progress(data.games).xp;
  const first = complete(1, data.games);
  assert(!first.questionIds.some((id) => prior.questionIds.includes(id)));
  const next = appendGame(data, first);
  assert.equal(JSON.stringify(next.games[0]), bytes);
  assert.equal(
    progress(next.games).xp,
    earned + 100,
    "ten new facts earn the ordinary ten XP each",
  );
  assert.equal(journeyProgress(next.games).unlocked, 2);
  assert.equal(parseData(JSON.stringify(next)).games.length, 2);
});
test("five consecutive journey rounds keep saved-result-before-ad order and three-round cadence, including final timeout", async () => {
  let data = emptyData(),
    attempts = 0,
    results = 0;
  const run = createRoundEndAdBreak();
  for (let stage = 1; stage <= 5; stage++) {
    const result = complete(stage, data.games, 10, stage === 5);
    data = appendGame(data, result);
    const state = {
      platform: "ios",
      game: { session: null, result, data },
      path: "/quiz",
      ready: true,
      foreground: true,
      busy: false,
      preferences: { ...defaultAdPreferences },
    };
    await run(result.id, {
      read: () => state,
      prepare: () => {},
      present: async () => {
        assert.ok(data.games.some((g) => g.id === result.id));
        attempts++;
      },
    });
    await run(result.id, {
      read: () => state,
      prepare: () => {},
      present: async () => {
        attempts++;
      },
    });
    results++;
    assert.equal(attempts, Math.floor(stage / 3));
  }
  assert.equal(results, 5);
  assert.equal(attempts, 1);
  assert.equal(data.games[4]!.answers[9]!.timedOut, true);
  assert.equal(journeyProgress(data.games).unlocked, 6);
});
