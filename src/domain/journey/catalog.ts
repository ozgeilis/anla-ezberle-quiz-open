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
export function matchesJourneyManifest(
  ref: JourneyRef,
  ids: readonly string[],
) {
  const stage = journeyStage(ref.stage);
  return (
    !!stage &&
    ids.length === 10 &&
    stage.questionIds.every((id, i) => ids[i] === id)
  );
}
