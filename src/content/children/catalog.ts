import { childQuestionPlayable, type ChildQuestion } from "./model";
import batch001 from "./batch-001.json";
import batch002 from "./batch-002.json";
import batch003 from "./batch-003.json";
import batch004 from "./batch-004.json";
import batch005 from "./batch-005.json";
import batch006 from "./batch-006.json";
import batch007 from "./batch-007.json";
import batch008 from "./batch-008.json";
import batch009 from "./batch-009.json";
export const childQuestions = [
  ...batch001,
  ...batch002,
  ...batch003,
  ...batch004,
  ...batch005,
  ...batch006,
  ...batch007,
  ...batch008,
  ...batch009,
] as unknown as readonly ChildQuestion[];
export const playableChildQuestions = childQuestions.filter(
  childQuestionPlayable,
);
