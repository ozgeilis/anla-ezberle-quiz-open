import assert from "node:assert/strict";
import test from "node:test";
import manifest from "../src/content/journey-v1.json";
import { questionById } from "../src/content/questions";
import {
  answerQuestion,
  advanceQuestion,
  createSession,
  finishSession,
  type GameRecord,
} from "../src/domain/game/engine";
import { gameQuestion } from "../src/content/questions/registry";
import {
  blankSentence,
  letterPuzzle,
  questionActivity,
  stageActivity,
  trueFalseAnswer,
  trueFalseOption,
  upper,
} from "../src/domain/journey/activities";
import {
  journeyGameStars,
  journeyProgress,
} from "../src/domain/journey/progress";
import { canRescue, rescueQuestion } from "../src/domain/journey/rescue";
import { progress } from "../src/domain/scoring/progress";
import { createRewarded } from "../src/features/ads/rewarded";
import { localizeQuestion } from "../src/localization/questions/catalog";
import { validRecord } from "../src/storage/schema";

const at = 1_800_000_000_000;
function play(correct: number) {
  let now = at,
    s = createSession("mixed", undefined, now, {
      journeyStage: 1,
      timed: true,
    });
  for (let i = 0; i < 10; i++) {
    const q = gameQuestion(s, s.questionIds[i]!)!;
    s = answerQuestion(
      s,
      i < correct ? q.correct : (q.correct + 1) % 4,
      now + 900,
    );
    if (i < 9) s = advanceQuestion(s, (now += 25_000));
  }
  return finishSession(s);
}
test("every activity keeps the sourced answer key in Turkish and English", () => {
  const served = { word: 0, blank: 0, truefalse: 0, quiz: 0 };
  for (const stage of manifest.stages)
    for (const [index, id] of stage.questionIds.entries())
      for (const language of ["tr", "en"] as const) {
        const q = localizeQuestion(questionById.get(id)!, language, 74);
        const view = {
          id,
          options: q.options.map((o) => o.text),
          correct: q.options.findIndex((o) => o.id === q.correctOptionId),
          explanation: q.explanation,
        };
        const answer = view.options[view.correct]!;
        const activity = questionActivity(stageActivity(stage.id), index, view);
        served[activity]++;
        if (activity === "word") {
          const { answer: letters, tiles } = letterPuzzle(view, language);
          assert.equal(letters.join(""), upper(answer, language));
          const pool = [...tiles];
          for (const letter of letters.slice(1)) {
            const found = pool.indexOf(letter);
            assert(found >= 0, `${id}: ${letter} is available`);
            pool.splice(found, 1);
          }
        } else if (activity === "blank") {
          const { before, after } = blankSentence(view)!;
          assert(q.explanation.includes(before + answer + after));
          view.options.forEach((o, i) => {
            if (i !== view.correct) assert(!(before + after).includes(o));
          });
        } else if (activity === "truefalse") {
          const truth = trueFalseOption(view) === view.correct;
          assert.equal(trueFalseAnswer(view, truth), view.correct);
          assert.notEqual(trueFalseAnswer(view, !truth), view.correct);
        }
      }
  for (const count of Object.values(served)) assert(count >= 150, `${count}`);
});
test("letter and fill-in stages are mostly their own activity", () => {
  for (const stage of manifest.stages) {
    const wanted = stageActivity(stage.id);
    if (wanted !== "word" && wanted !== "blank") continue;
    const own = stage.questionIds.filter((id, i) => {
      const q = questionById.get(id)!;
      return (
        questionActivity(wanted, i, {
          id,
          options: q.options.map((o) => o.text),
          correct: q.options.findIndex((o) => o.id === q.correctOptionId),
          explanation: q.explanation,
        }) === wanted
      );
    });
    assert(own.length >= 8, `stage ${stage.id}: ${own.length}`);
  }
});
test("Turkish capitals keep dotted and dotless i apart", () => {
  assert.equal(upper("ıhlamur iftar", "tr"), "IHLAMUR İFTAR");
  assert.equal(upper("ihram", "en"), "IHRAM");
});
test("a last chance needs three to five correct, happens once and never adds XP", () => {
  assert.deepEqual(
    [2, 3, 5, 6].map((n) => canRescue(play(n))),
    [false, true, true, false],
  );
  const missed = play(5),
    question = rescueQuestion(missed)!;
  assert(!missed.questionIds.includes(question.id));
  assert.equal(rescueQuestion(missed)!.id, question.id);
  const record = (optionId: string | null): GameRecord => ({
    ...missed,
    rescue: { questionId: question.id, optionId, at: at + 400_000 },
  });
  const won = record(question.correctOptionId),
    wrong = record(
      question.options.find((o) => o.id !== question.correctOptionId)!.id,
    ),
    late = record(null);
  for (const game of [won, wrong, late]) {
    assert(validRecord(game));
    assert(!canRescue(game));
    assert.equal(progress([game]).xp, progress([missed]).xp);
  }
  assert.equal(journeyGameStars(won), 1);
  assert.equal(journeyProgress([won]).unlocked, 2);
  assert.equal(journeyProgress([wrong]).unlocked, 1);
  assert.equal(journeyProgress([late]).unlocked, 1);
  assert(!validRecord(record("not-an-option")));
  assert(
    !validRecord({
      ...won,
      rescue: { ...won.rescue!, questionId: missed.questionIds[0]! },
    }),
  );
});
test("only an earned rewarded ad opens the paid chance", async () => {
  const make = () => {
    const on: Record<string, () => void> = {};
    let ready = false;
    const ad = createRewarded(
      {
        load() {},
        show: () => Promise.resolve(),
        destroy() {},
        listen(event, fn) {
          on[event] = fn;
          return () => {};
        },
      },
      (value) => (ready = value),
    );
    ad.load();
    on.loaded!();
    assert(ready);
    return { ad, on };
  };
  const a = make(),
    shown = a.ad.show();
  a.on.earned!();
  a.on.closed!();
  assert.equal(await shown, true);
  assert.equal(await a.ad.show(), false);
  const b = make(),
    skipped = b.ad.show();
  b.on.closed!();
  assert.equal(await skipped, false);
});
