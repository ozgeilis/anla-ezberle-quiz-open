import { journeyQuestion } from "../../content/puzzles/lookup";
import type { GameRecord } from "../game/engine";
import { gameQuestion } from "../../content/questions/registry";
import {
  JOURNEY_SIZE,
  matchesJourneyManifest,
  validJourneyRef,
} from "./catalog";

export function journeyStars(correct: number) {
  return correct === 10 ? 3 : correct >= 8 ? 2 : correct >= 6 ? 1 : 0;
}
export function journeyCorrect(game: GameRecord) {
  return game.answers.filter(
    (a) => gameQuestion(game, a.questionId)?.correct === a.option,
  ).length;
}
/** A passed last question earns the first star, never more. */
export function journeyGameStars(game: GameRecord) {
  const rescued =
    !!game.rescue &&
    game.rescue.optionId !== null &&
    journeyQuestion(game.rescue.questionId)?.correctOptionId ===
      game.rescue.optionId;
  return Math.max(journeyStars(journeyCorrect(game)), rescued ? 1 : 0);
}
/** True right after the round that first passed the stage before the open one. */
export function justUnlocked(games: readonly GameRecord[], stage: number) {
  const { unlocked, best } = journeyProgress(games);
  if (stage < 2 || stage !== unlocked || best[stage]) return false;
  const passes = games.filter(
    (g) => g.journey?.stage === stage - 1 && journeyGameStars(g) > 0,
  );
  return passes.length === 1 && games.at(-1) === passes[0];
}
/** Derived only from successfully saved rounds; no second XP or progress store. */
export function journeyProgress(games: readonly GameRecord[]) {
  const best: Record<number, number> = {};
  for (const game of games) {
    if (
      !validJourneyRef(game.journey) ||
      game.bankVersion !== 74 ||
      !matchesJourneyManifest(game.journey, game.questionIds) ||
      game.answers.length !== 10
    )
      continue;
    best[game.journey.stage] = Math.max(
      best[game.journey.stage] ?? 0,
      journeyGameStars(game),
    );
  }
  let unlocked = 1;
  while (unlocked < JOURNEY_SIZE && (best[unlocked] ?? 0) > 0) unlocked++;
  const completed = Object.values(best).filter((stars) => stars > 0).length;
  return {
    best,
    unlocked,
    completed,
    stars: Object.values(best).reduce((a, b) => a + b, 0),
    finished: completed === JOURNEY_SIZE,
  };
}
