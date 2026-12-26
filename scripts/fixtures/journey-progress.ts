import {
  advanceQuestion,
  answerQuestion,
  createSession,
  finishSession,
} from "../../src/domain/game/engine";
import { gameQuestion } from "../../src/content/questions/registry";
import { appendGame, emptyData } from "../../src/storage/schema";
/** Real engine records for every stage before the one under test. */
export function progressTo(stage: number) {
  let data = emptyData(),
    now = Date.now() - 200 * 600_000;
  for (let n = 1; n < stage; n++) {
    let s = createSession("mixed", undefined, now, {
      journeyStage: n,
      history: data.games,
      timed: true,
    });
    for (let i = 0; i < 10; i++) {
      s = answerQuestion(
        s,
        gameQuestion(s, s.questionIds[i]!)!.correct,
        now + 900,
      );
      if (i < 9) s = advanceQuestion(s, (now += 25_000));
    }
    data = appendGame(data, finishSession(s));
    now += 60_000;
  }
  return JSON.stringify(data);
}
