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
    const correct = game.answers.filter(
      (a) => gameQuestion(game, a.questionId)?.correct === a.option,
    ).length;
    best[game.journey.stage] = Math.max(
      best[game.journey.stage] ?? 0,
      journeyStars(correct),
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
