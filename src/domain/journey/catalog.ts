import { journeyQuestion } from "../../content/puzzles/lookup";
import manifest from "../../content/journey-v1.json";
export const JOURNEY_VERSION = 1 as const;
export const JOURNEY_SIZE = 100;
export const CHAPTER_SIZE = 10;
export type JourneyRef = { version: typeof JOURNEY_VERSION; stage: number };
export function journeyStage(stage: number) {
  return Number.isInteger(stage) && stage >= 1 && stage <= JOURNEY_SIZE
    ? manifest.stages.find((entry) => entry.id === stage)
    : undefined;
}
export function validJourneyRef(value: unknown): value is JourneyRef {
  if (!value || typeof value !== "object") return false;
  const ref = value as Record<string, unknown>;
  return (
    ref.version === JOURNEY_VERSION &&
    typeof ref.stage === "number" &&
    !!journeyStage(ref.stage)
  );
}
const stageQuestions = new Set(manifest.stages.flatMap((s) => s.questionIds));
export const isStageQuestion = (id: string) => stageQuestions.has(id);
/** Repeats are swapped for new questions, so only the shape is fixed. */
export function matchesJourneyManifest(
  ref: JourneyRef,
  ids: readonly string[],
) {
  return (
    !!journeyStage(ref.stage) &&
    ids.length === 10 &&
    new Set(ids).size === 10 &&
    ids.every((id) => !!journeyQuestion(id))
  );
}
