import { childQuestionPlayable, type ChildQuestion } from "./model";
import batch001 from "./batch-001.json";
export const childQuestions = batch001 as unknown as readonly ChildQuestion[];
export const playableChildQuestions = childQuestions.filter(
  childQuestionPlayable,
);
