import type { ContentChannel, Question } from "../../content/questions";
import { stageBank } from "../../content/play";
import type { Language } from "../../localization/language";
import { puzzles } from "../../content/puzzles";
import { journeyQuestion } from "../../content/puzzles/lookup";
import { unseenQuestionPool } from "../game/history";
import type { GameRecord } from "../game/engine";
import {
  hashText,
  questionActivity,
  stageActivity,
  type Activity,
} from "./activities";
import { journeyCorrect } from "./progress";

/** Six correct pass a stage, so one more question only helps after five. */
export const RESCUE_CORRECT = 5;
export interface JourneyRescue {
  questionId: string;
  /** Canonical option ID, or null when time ran out. */
  optionId: string | null;
  at: number;
}
export function canRescue(game: GameRecord) {
  return (
    !!game.journey && !game.rescue && journeyCorrect(game) === RESCUE_CORRECT
  );
}
/** The last question keeps the activity of its stage; the finale uses letters. */
export function rescueActivity(stage: number): Activity {
  const activity = stageActivity(stage);
  if (activity === "puzzle") return "match";
  return activity === "mixed" ? "word" : activity;
}
/** Stable per attempt, and new to the player while anything new is left. */
export function rescueQuestion(
  game: GameRecord,
  history: readonly GameRecord[],
  channel?: ContentChannel,
  language?: Language,
) {
  if (!game.journey) return undefined;
  const activity = rescueActivity(game.journey.stage);
  const levels = new Set(
    game.questionIds.map((id) => journeyQuestion(id)?.difficulty),
  );
  const bank: readonly Question[] =
    activity === "match" ? puzzles : stageBank(channel, language);
  const all = bank.filter(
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
  const unseen = unseenQuestionPool(all, history);
  const pool = unseen.length ? unseen : all;
  return pool[hashText(`rescue:${game.id}`) % pool.length];
}
