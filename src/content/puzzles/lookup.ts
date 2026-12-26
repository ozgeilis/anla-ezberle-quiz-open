import { addedById } from "../added";
import { easyById } from "../easy";
import { questionById } from "../questions";
import type { Question } from "../questions/model";
import { puzzleById } from ".";
/** Bank questions, easy questions and journey puzzles share one ID space. */
export function journeyQuestion(id: string): Question | undefined {
  return (
    questionById.get(id) ??
    puzzleById.get(id) ??
    easyById.get(id) ??
    addedById.get(id)
  );
}
