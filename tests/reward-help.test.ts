import assert from "node:assert/strict";
import test from "node:test";
import { stageBank } from "../src/content/play";
import {
  answerQuestion,
  advanceQuestion,
  createSession,
  finishSession,
  type GameRecord,
} from "../src/domain/game/engine";
import { QuestionClock } from "../src/domain/game/question-clock";
import { gameQuestion } from "../src/content/questions/registry";
import { letterPuzzle, wordEligible } from "../src/domain/journey/activities";
import { givenTiles, removedOptions } from "../src/domain/journey/hints";
import {
  extraQuestDays,
  extraQuestGame,
  questBonus,
  questDay,
  questGame,
} from "../src/domain/scoring/quests";
import { rewardSummary } from "../src/domain/scoring/rewards";
import { soloRounds } from "../src/features/ranking/soloRounds";
import { validRecord } from "../src/storage/schema";

const asked = stageBank("production", "tr").map((q) => ({
  id: q.id,
  options: q.options.map((o) => o.text),
  correct: q.options.findIndex((o) => o.id === q.correctOptionId),
  explanation: q.explanation,
}));
test("the options hint always leaves the right answer and one wrong one", () => {
  for (const q of asked) {
    const gone = removedOptions(q);
    assert.equal(new Set(gone).size, 2);
    assert(!gone.includes(q.correct));
  }
  assert.deepEqual(
    removedOptions({
      id: "x",
      options: ["a", "b"],
      correct: 0,
      explanation: "",
    }),
    [],
  );
});
test("the letter hint places right letters and never finishes the word", () => {
  for (const q of asked.filter(wordEligible)) {
    const puzzle = letterPuzzle(q, "tr"),
      given = givenTiles(puzzle, []);
    assert(given.length >= 1 && given.length <= 2, q.id);
    assert(given.length < puzzle.answer.length - 1);
    assert.equal(new Set(given).size, given.length);
    given.forEach((tile, i) =>
      assert.equal(puzzle.tiles[tile], puzzle.answer[i + 1]),
    );
  }
  // Right letters stay, a wrong one after them makes room.
  const puzzle = { answer: [..."KALEM"], tiles: [..."MLEAAX"] };
  assert.deepEqual(givenTiles(puzzle, [3, 5]), [3, 1, 2]);
});
test("time stands still behind an ad and goes on exactly where it was", () => {
  let mono = 0;
  const clock = new QuestionClock(
    1000,
    () => mono,
    0,
    20_000,
    0,
    () => mono,
  );
  mono = 6000;
  clock.hold();
  mono = 90_000;
  assert.equal(clock.remaining(), 14_000);
  assert(!clock.expired());
  clock.release();
  mono += 4000;
  assert.equal(clock.remaining(), 10_000);
  assert.equal(clock.now(), 11_000);
  // Releasing twice gives nothing extra.
  clock.release();
  mono += 11_000;
  assert(clock.expired());
});
test("the extra quest pays fifty XP once a day, here and in the ranking", () => {
  const noon = Date.parse("2027-01-04T09:00:00Z"),
    day = questDay(noon);
  for (let d = 0; d < 8; d++) assert.notEqual(extraQuestGame(d), questGame(d));
  const round = (right: number, time: number, extraQuest: boolean) => {
    let s = createSession("mixed", undefined, time - 100_000, {
      activity: extraQuestGame(day),
      extraQuest,
    });
    for (let i = 0; i < 10; i++) {
      const { correct } = gameQuestion(s, s.questionIds[i]!)!;
      s = answerQuestion(
        s,
        i < right ? correct : (correct + 1) % 4,
        time - (9 - i) * 1000,
      );
      if (i < 9) s = advanceQuestion(s, time - (9 - i) * 1000);
    }
    const game: GameRecord = finishSession(s);
    assert(validRecord(game));
    return game;
  };
  const won = round(7, noon, true),
    lost = round(6, noon + 1000, true),
    plain = round(10, noon + 2000, false),
    again = round(9, noon + 3000, true);
  assert.deepEqual(extraQuestDays([lost, plain]), []);
  const games = [lost, won, plain, again];
  assert.deepEqual(extraQuestDays(games), [{ day, completedAt: noon }]);
  assert.equal(questBonus(games), 0);
  assert.equal(rewardSummary(games), (6 + 7 + 10 + 9) * 10 + 50);
  const rounds = soloRounds(games);
  assert.equal(
    rounds.reduce((sum, r) => sum + r[1], 0),
    rewardSummary(games),
  );
  // The live server accepts quests only as five digits and fifty points.
  const extra = rounds.find(([id]) => id.startsWith("quest-"))!;
  assert.match(extra[0], /^quest-[0-9]{5}$/);
  assert.notEqual(extra[0], `quest-${day}`);
  assert.equal(extra[1], 50);
  assert(!validRecord({ ...won, activity: undefined }));
});
