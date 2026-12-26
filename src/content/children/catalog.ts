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
import batch010 from "./batch-010.json";
import batch011 from "./batch-011.json";
import batch012 from "./batch-012.json";
import batch013 from "./batch-013.json";
import batch014 from "./batch-014.json";
import batch015 from "./batch-015.json";
import batch016 from "./batch-016.json";
import batch017 from "./batch-017.json";
import batch018 from "./batch-018.json";
import batch019 from "./batch-019.json";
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
  ...batch010,
  ...batch011,
  ...batch012,
  ...batch013,
  ...batch014,
  ...batch015,
  ...batch016,
  ...batch017,
  ...batch018,
  ...batch019,
] as unknown as readonly ChildQuestion[];
export const playableChildQuestions = childQuestions.filter(
  childQuestionPlayable,
);
