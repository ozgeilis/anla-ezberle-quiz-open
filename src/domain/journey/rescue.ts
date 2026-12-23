import {
  playableQuestions,
  questionById,
  type ContentChannel,
} from "../../content/questions";
import type { GameRecord } from "../game/engine";
import {
  hashText,
  questionActivity,
  stageActivity,
  type Activity,
} from "./activities";
import { journeyCorrect } from "./progress";

/** One last question can still pass a stage that was missed by a little. */
export const RESCUE_MIN_CORRECT = 3;
export interface JourneyRescue {
  questionId: string;
  /** Canonical option ID, or null when time ran out. */
  optionId: string | null;
  at: number;
}
export function canRescue(game: GameRecord) {
  const correct = journeyCorrect(game);
  return (
    !!game.journey &&
    !game.rescue &&
    correct >= RESCUE_MIN_CORRECT &&
    correct < 6
  );
}
/** The last question keeps the activity of its stage; the finale uses letters. */
export function rescueActivity(stage: number): Activity {
  const activity = stageActivity(stage);
  return activity === "mixed" ? "word" : activity;
}
/** Stable per attempt and never one of the ten questions just played. */
export function rescueQuestion(game: GameRecord, channel?: ContentChannel) {
  if (!game.journey) return undefined;
  const activity = rescueActivity(game.journey.stage);
  const levels = new Set(
    game.questionIds.map((id) => questionById.get(id)?.difficulty),
  );
  const pool = playableQuestions(channel).filter(
    (q) =>
      levels.has(q.difficulty) &&
      !game.questionIds.includes(q.id) &&
      questionActivity(activity, 0, {
        id: q.id,
        options: q.options.map((o) => o.text),
        correct: q.options.findIndex((o) => o.id === q.correctOptionId),
        explanation: q.explanation,
      }) === activity,
  );
  return pool[hashText(`rescue:${game.id}`) % pool.length];
}
