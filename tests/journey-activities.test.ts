import {
  dailyQuests,
  questBonus,
  questDay,
  questGame,
  questsDone,
} from "../src/domain/scoring/quests";
import { rewardSummary } from "../src/domain/scoring/rewards";
import assert from "node:assert/strict";
import test from "node:test";
import manifest from "../src/content/journey-v1.json";
import { journeyQuestion } from "../src/content/puzzles/lookup";
import { selectionConceptKeys } from "../src/domain/game/concepts";
import { addedQuestions } from "../src/content/added";
import { easyById, easyQuestions } from "../src/content/easy";
import { playBank } from "../src/content/play";
import { questionById } from "../src/content/questions";
import { retiredQuestions } from "../src/content/retired";
import { puzzles } from "../src/content/puzzles";
import {
  answerQuestion,
  advanceQuestion,
  createSession,
  dateKey,
  finishSession,
  type GameRecord,
} from "../src/domain/game/engine";
import { gameQuestion } from "../src/content/questions/registry";
import {
  arrange,
  freeActivities,
  matchPairs,
  orderItems,
  blankSentence,
  letterPuzzle,
  questionActivity,
  stageActivity,
  trueFalseAnswer,
  trueFalseOption,
  upper,
} from "../src/domain/journey/activities";
import {
  justUnlocked,
  journeyGameStars,
  journeyProgress,
} from "../src/domain/journey/progress";
import { trailBetween, trailStops } from "../src/domain/journey/trail";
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
  const served = {
    word: 0,
    blank: 0,
    truefalse: 0,
    quiz: 0,
    order: 0,
    match: 0,
  };
  for (const stage of manifest.stages)
    for (const [index, id] of stage.questionIds.entries())
      for (const language of ["tr", "en"] as const) {
        const q = localizeQuestion(journeyQuestion(id)!, language, 74);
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
          const filled = before + answer + after;
          assert(
            q.explanation.toLowerCase().includes(filled.toLowerCase()) ||
              upper(q.explanation, language).includes(upper(filled, language)),
          );
          view.options.forEach((o, i) => {
            if (i !== view.correct) assert(!(before + after).includes(o));
          });
        } else if (activity === "truefalse") {
          const truth = trueFalseOption(view) === view.correct;
          assert.equal(trueFalseAnswer(view, truth), view.correct);
          assert.notEqual(trueFalseAnswer(view, !truth), view.correct);
        }
      }
  for (const count of Object.values(served)) assert(count >= 40, `${count}`);
});
test("a fill-in finds the answer in lower case inside its sentence", () => {
  const sentence = (options: string[], explanation: string) =>
    blankSentence({ id: "x", options, correct: 0, explanation });
  assert.deepEqual(
    sentence(["İnsanlar", "Atlar"], "Nâs kelimesi insanlar demektir."),
    { before: "Nâs kelimesi ", after: " demektir." },
  );
  assert.equal(
    sentence(["Dağ", "Deniz"], "Dağ, sûrede geçen dağ demektir."),
    null,
  );
});
test("letter and fill-in stages are mostly their own activity", () => {
  for (const stage of manifest.stages) {
    const wanted = stageActivity(stage.id);
    if (wanted !== "word" && wanted !== "blank") continue;
    const own = stage.questionIds.filter((id, i) => {
      const q = journeyQuestion(id)!;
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
test("a last chance needs exactly five correct, happens once and never adds XP", () => {
  assert.deepEqual(
    [3, 4, 5, 6].map((n) => canRescue(play(n))),
    [false, false, true, false],
  );
  const missed = play(5),
    question = rescueQuestion(missed, [missed])!;
  assert(!missed.questionIds.includes(question.id));
  assert.equal(rescueQuestion(missed, [missed])!.id, question.id);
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
test("a rewarded request that brings no ad says so at once", () => {
  const on: Record<string, () => void> = {};
  let failed = 0;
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
    () => {},
    () => failed++,
  );
  ad.load();
  on.error!();
  assert.equal(failed, 1);
  ad.dispose();
  assert.equal(failed, 1);
});

test("puzzles have one right answer in every language", () => {
  assert.equal(new Set(puzzles.map((p) => p.id)).size, puzzles.length);
  for (const puzzle of puzzles)
    for (const language of ["tr", "en", "ar"] as const) {
      const local = puzzle.locales[language];
      assert.equal(new Set(local.options).size, 4, puzzle.id);
      const view = { id: puzzle.id, correct: 0, ...local };
      if (puzzle.kind === "order") {
        const numbers = [...local.explanation.matchAll(/\((\d+)\)/g)].map((m) =>
          Number(m[1]),
        );
        assert(
          numbers.every((n, i) => !i || n > numbers[i - 1]!),
          local.explanation,
        );
      }
      if (puzzle.kind === "order")
        assert.equal(new Set(orderItems(view)).size, 4, puzzle.id);
      else {
        const pairs = matchPairs(view);
        for (const side of [0, 1])
          assert.equal(new Set(pairs.map((p) => p[side])).size, 4, puzzle.id);
      }
    }
  for (const key of ["a", "b", "c", "d", "e", "f"])
    assert.notDeepEqual(arrange(4, key), [0, 1, 2, 3]);
});
test("no question or fact returns while anything new is left, in any mix of modes", () => {
  const history: GameRecord[] = [];
  const ids = new Set<string>(),
    facts = new Set<string>();
  let now = Date.parse("2026-12-24T09:00:00Z"),
    stage = 1;
  for (let round = 0; round < 60; round++) {
    const kind = round % 6;
    const options =
      kind === 0 || kind === 3
        ? { journeyStage: stage }
        : kind === 1
          ? { quickPlay: true }
          : kind === 4
            ? { activity: freeActivities[Math.floor(round / 6) % 4]! }
            : {};
    let s = createSession(kind === 5 ? "daily" : "mixed", undefined, now, {
      ...options,
      timed: true,
      history: [...history],
    });
    for (const id of s.questionIds) {
      assert(!ids.has(id), `round ${round}: ${id} came back`);
      ids.add(id);
      for (const key of selectionConceptKeys(journeyQuestion(id)!)) {
        if (key.startsWith("template:")) continue;
        assert(!facts.has(key), `round ${round}: ${key} came back`);
        facts.add(key);
      }
    }
    // Every other journey attempt fails, so the same stage is played again.
    const pass = kind !== 0;
    for (let i = 0; i < 10; i++) {
      const q = gameQuestion(s, s.questionIds[i]!)!;
      s = answerQuestion(s, pass ? q.correct : (q.correct + 1) % 4, now + 900);
      if (i < 9) s = advanceQuestion(s, (now += 50_000));
    }
    const game = finishSession(s);
    assert(validRecord(game), `round ${round}`);
    history.push(game);
    if (kind === 3) stage++;
    now += (24 * 3600_000) / 6;
  }
  assert.equal(ids.size, 600);
});
test("quick play keeps going after the bank is used up, without recent repeats", () => {
  const history: GameRecord[] = [];
  let now = Date.parse("2026-12-24T09:00:00Z");
  for (let round = 0; round < 330; round++) {
    let s = createSession("mixed", undefined, now, {
      quickPlay: true,
      history: [...history],
    });
    const recent = new Set(history.slice(-20).flatMap((g) => g.questionIds));
    assert(!s.questionIds.some((id) => recent.has(id)), `round ${round}`);
    for (let i = 0; i < 10; i++) {
      s = answerQuestion(s, 0, now + 1);
      if (i < 9) s = advanceQuestion(s, ++now);
    }
    history.push(finishSession(s));
    now += 60_000;
  }
});

test("each game alone runs at least twenty rounds without a single repeat", () => {
  for (const activity of freeActivities) {
    const history: GameRecord[] = [],
      ids = new Set<string>();
    for (let round = 0; round < 20; round++) {
      const s = createSession("mixed", undefined, at + round * 1e6, {
        activity,
        history: [...history],
      });
      for (const id of s.questionIds) {
        assert(!ids.has(id), `${activity} round ${round}: ${id}`);
        ids.add(id);
      }
      history.push({ ...s, completedAt: s.startedAt } as GameRecord);
    }
  }
});

test("easy questions are complete in Turkish and English and hide no hint", () => {
  assert.equal(easyById.size, 1001);
  assert(easyQuestions.length >= 700);
  assert.equal(
    new Set(easyQuestions.map((q) => q.question)).size,
    easyQuestions.length,
  );
  const places = [0, 0, 0, 0];
  for (const q of easyQuestions) {
    places[q.options.findIndex((o) => o.id === q.correctOptionId)]!++;
    for (const language of ["tr", "en"] as const) {
      const local = localizeQuestion(q, language, 74);
      assert(local.question.trim() && local.explanation.length > 15, q.id);
      assert.equal(new Set(local.options.map((o) => o.text)).size, 4, q.id);
      assert(
        local.options.every((o) => o.text.trim()),
        q.id,
      );
    }
  }
  for (const n of places) assert(n > easyQuestions.length / 8, `${places}`);
});

test("a lock opens once, right after the stage before it is first passed", () => {
  const passed = play(6),
    missed = play(5);
  assert(!justUnlocked([missed], 2));
  assert(justUnlocked([missed, passed], 2));
  assert(!justUnlocked([passed, { ...passed, id: "again" }], 2));
  assert(!justUnlocked([passed, missed], 2));
  assert(!justUnlocked([passed], 3));
});
test("the road between two stops starts and ends on them", () => {
  for (let n = 1; n < 10; n++) {
    const road = trailBetween(n, n + 1);
    assert.deepEqual(road[0], trailStops[n - 1]);
    assert.deepEqual(road.at(-1), trailStops[n]);
  }
});

test("a released easy question is never removed: saved games point to it", () => {
  // IDs 1–591 reached test phones on 23 December; only these were never used.
  const unused = new Set([111, 540, 566, 573, 525]);
  const ids = easyById;
  for (let n = 1; n <= 591; n++)
    if (!unused.has(n))
      assert(ids.has(`ez-${String(n).padStart(4, "0")}`), `${n}`);
});

test("daily quests count today's rounds only and pay fifty XP once a day", () => {
  const noon = Date.parse("2027-01-04T09:00:00Z"),
    day = questDay(noon);
  const move = (game: GameRecord, id: string, time: number): GameRecord => ({
    ...game,
    id,
    completedAt: time,
  });
  const passed = move(play(10), "stage", noon);
  const round = (id: string, time: number): GameRecord => {
    let s = createSession("mixed", undefined, time - 400_000, {
      activity: questGame(day),
      history: [passed],
    });
    for (let i = 0; i < 10; i++) {
      s = answerQuestion(
        s,
        gameQuestion(s, s.questionIds[i]!)!.correct,
        time - 400_000 + i * 1000,
      );
      if (i < 9) s = advanceQuestion(s, time - 400_000 + i * 1000);
    }
    return move(finishSession(s), id, time);
  };
  assert.deepEqual(
    dailyQuests([], day).map((q) => q.value),
    [0, 0, 0],
  );
  assert(!questsDone(dailyQuests([passed], day)));
  const game = round("game", noon + 1000);
  assert(questsDone(dailyQuests([passed, game], day)));
  assert.equal(questBonus([passed, game]), 50);
  assert.equal(questBonus([passed, game, round("more", noon + 5000)]), 50);
  assert.equal(rewardSummary([passed, game]), 250);
  // A game finished the next day belongs to the next day.
  assert.equal(questBonus([passed, round("late", noon + 86_400_000)]), 0);
  assert.equal(new Set([0, 1, 2, 3].map(questGame)).size, 4);
});
test("the quest day turns over at midnight in Istanbul", () => {
  const before = Date.parse("2027-01-04T20:59:00Z"),
    after = Date.parse("2027-01-04T21:00:00Z");
  assert.equal(questDay(after), questDay(before) + 1);
  assert.equal(
    questDay(after),
    questDay(Date.parse(`${dateKey(new Date(after))}T09:00:00Z`)),
  );
});

test("Match and Order holds nothing but matching and ordering", () => {
  for (const stage of manifest.stages)
    if (stageActivity(stage.id) === "puzzle")
      for (const [i, id] of stage.questionIds.entries()) {
        const q = journeyQuestion(id)!;
        const kind = questionActivity("puzzle", i, {
          id,
          options: q.options.map((o) => o.text),
          correct: 0,
          explanation: q.explanation,
        });
        assert(kind === "match" || kind === "order", `${stage.id}: ${id}`);
      }
  const s = createSession("mixed", undefined, at, { activity: "puzzle" });
  assert(s.questionIds.every((id) => id.startsWith("pz-")));
});
test("retired questions stay readable but are never asked again", () => {
  assert(retiredQuestions.size > 400);
  for (const id of retiredQuestions) {
    assert(journeyQuestion(id), id);
    assert(!playBank().some((q) => q.id === id), id);
  }
  assert(!easyQuestions.some((q) => retiredQuestions.has(q.id)));
  // No round asks what one encyclopedia or one translation says.
  for (const q of [...playBank(), ...easyQuestions])
    for (const language of ["tr", "en"] as const)
      assert.doesNotMatch(
        localizeQuestion(q, language, 74).question,
        /TDV|Diyanet/,
        q.id,
      );
});
test("added questions are complete, distinct and hide no hint", () => {
  assert(addedQuestions.length >= 189);
  const places = [0, 0, 0, 0];
  for (const q of addedQuestions) {
    assert(!questionById.has(q.id));
    places[q.options.findIndex((o) => o.id === q.correctOptionId)]!++;
    for (const text of [q.locales.en, q.locales.az]) {
      assert(text.question && text.explanation, q.id);
      assert.equal(new Set(text.options).size, 4, q.id);
    }
  }
  for (const n of places) assert(n > addedQuestions.length / 8, `${places}`);
});
test("letter tiles use the alphabet of the answer", () => {
  const latin = letterPuzzle(
    { id: "x", options: ["Moses", "B", "C", "D"], correct: 0, explanation: "" },
    "ar",
  );
  assert(!latin.rtl && latin.tiles.every((l) => /[A-Z]/.test(l)));
  const arabic = letterPuzzle(
    { id: "x", options: ["موسى", "ب", "ج", "د"], correct: 0, explanation: "" },
    "ar",
  );
  assert(arabic.rtl && !arabic.tiles.some((l) => /[A-Z]/.test(l)));
});
