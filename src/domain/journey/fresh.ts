import type { Question } from "../../content/questions/model";
import { isEasyQuestion } from "../../content/easy";
import { puzzles, puzzleKind } from "../../content/puzzles";
import { journeyQuestion } from "../../content/puzzles/lookup";
import { selectionConceptKeys } from "../game/concepts";
import type { GameRecord } from "../game/engine";
import { seenQuestions } from "../game/history";
import { questionActivity, stageActivity } from "./activities";
import { isStageQuestion } from "./catalog";

/** How many past rounds a question stays out once nothing new is left. */
const LONG_AGO = 40;
const activityOf = (stage: number, index: number, q: Question) =>
  questionActivity(stageActivity(stage), index, {
    id: q.id,
    options: q.options.map((o) => o.text),
    correct: q.options.findIndex((o) => o.id === q.correctOptionId),
    explanation: q.explanation,
  });
/**
 * The planned ten questions, except those this player has already met in any
 * mode: each is replaced by a new one of the same activity and difficulty.
 * A replayed stage is therefore a new set, not the same ten again.
 */
export function freshJourneyQuestions(
  stage: { id: number; questionIds: readonly string[] },
  available: readonly Question[],
  history: readonly GameRecord[],
): Question[] {
  const offered = new Set(available);
  const planned = stage.questionIds.map((id) => {
    const q = journeyQuestion(id);
    if (!q || (!puzzleKind(id) && !offered.has(q)))
      throw new Error("Yolculuk sorusu bu içerik kanalında kullanılamıyor.");
    return q;
  });
  const seen = seenQuestions(history);
  if (!planned.some(seen)) return planned;
  const recent = seenQuestions(history.slice(-LONG_AGO));
  const result = [...planned];
  planned.forEach((q, i) => {
    if (!seen(q)) return;
    const others = new Set(
      result.flatMap((o, j) => (j === i ? [] : selectionConceptKeys(o))),
    );
    const activity = activityOf(stage.id, i, q);
    const pool = (puzzleKind(q.id) ? puzzles : available).filter(
      (o) => !selectionConceptKeys(o).some((k) => others.has(k)),
    );
    const same = (o: Question) => o.difficulty === q.difficulty;
    const fits = (o: Question) =>
      puzzleKind(q.id) ? true : activityOf(stage.id, i, o) === activity;
    // Spare questions first, so later stages keep their own.
    const spare = (o: Question) => !isStageQuestion(o.id);
    // An everyday question is followed by another one while any is new.
    const kin = (o: Question) => isEasyQuestion(o.id) === isEasyQuestion(q.id);
    const next =
      pool.find((o) => spare(o) && kin(o) && same(o) && !seen(o) && fits(o)) ??
      pool.find((o) => spare(o) && same(o) && !seen(o) && fits(o)) ??
      pool.find((o) => same(o) && !seen(o) && fits(o)) ??
      pool.find((o) => !seen(o) && fits(o)) ??
      pool.find((o) => !recent(o) && fits(o));
    if (next) result[i] = next;
  });
  return result;
}
const pools = new WeakMap<readonly Question[], Map<string, Question[]>>();
/** Every bank question that can carry one activity. */
export function activityPool(
  activity: "word" | "blank" | "truefalse",
  available: readonly Question[],
) {
  const cached = pools.get(available) ?? new Map<string, Question[]>();
  pools.set(available, cached);
  let pool = cached.get(activity);
  if (!pool) {
    pool = available.filter(
      (q) =>
        questionActivity(activity, 0, {
          id: q.id,
          options: q.options.map((o) => o.text),
          correct: q.options.findIndex((o) => o.id === q.correctOptionId),
          explanation: q.explanation,
        }) === activity,
    );
    cached.set(activity, pool);
  }
  return pool;
}
