import type { ChildQuestion } from "../../content/children/model";
export interface ChildRound {
  ids: string[];
  answers: number[];
  language: "tr" | "en";
}
export interface ChildRecord extends ChildRound {
  id: string;
  correct: number;
  completedAt: string;
}
export const CHILD_PROGRESS_KEY = "islami-quiz:children-progress:v1";
/** Never reads/writes the adult GameRecord, XP, question registry or online IDs. */
export function createChildRound(
  pool: readonly ChildQuestion[],
  language: "tr" | "en",
  random = Math.random,
): ChildRound {
  const ids = pool.map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  return { ids: ids.slice(0, 10), answers: [], language };
}
export function answerChildRound(
  round: ChildRound,
  answer: number,
): ChildRound {
  if (
    !Number.isInteger(answer) ||
    answer < 0 ||
    answer > 3 ||
    round.answers.length >= round.ids.length
  )
    return round;
  return { ...round, answers: [...round.answers, answer] };
}
export function finishChildRound(
  round: ChildRound,
  pool: readonly ChildQuestion[],
  id: string,
  completedAt: string,
): ChildRecord | null {
  if (
    round.ids.length !== 10 ||
    round.answers.length !== 10 ||
    new Set(round.ids).size !== 10 ||
    round.ids.some((id) => !pool.some((q) => q.id === id)) ||
    round.answers.some((a) => !Number.isInteger(a) || a < 0 || a > 3)
  )
    return null;
  const correct = round.ids.reduce(
    (count, qid, i) =>
      count +
      Number(pool.find((q) => q.id === qid)?.correct === round.answers[i]),
    0,
  );
  return { ...round, id, completedAt, correct };
}
