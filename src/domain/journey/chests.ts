import { CHAPTER_SIZE, JOURNEY_SIZE } from "./catalog";
import type { journeyProgress } from "./progress";
import { SCENE_WIDTH, stageStop, type Point } from "./trail";

/** One chest waits at the end of every chapter. */
export const CHEST_COUNT = JOURNEY_SIZE / CHAPTER_SIZE;
/** What was opened and spent; the balance itself is never stored. */
export interface ChestRecord {
  /** Chapters whose chest has been opened. */
  opened: number[];
  /** Free hints already used. */
  used: number;
}
type Progress = Pick<
  ReturnType<typeof journeyProgress>,
  "unlocked" | "finished"
>;
type Holder = { chests?: ChestRecord };

/** Free hints inside; every fifth chest is a bigger one. */
export const chestHints = (chest: number) => (chest % 5 === 0 ? 5 : 3);
export const chestEarned = (chest: number, { unlocked, finished }: Progress) =>
  finished || unlocked > chest * CHAPTER_SIZE;
export const chestOpened = ({ chests }: Holder, chest: number) =>
  !!chests?.opened.includes(chest);
/** The first earned chest that is still closed. */
export function waitingChest(data: Holder, progress: Progress) {
  for (let chest = 1; chest <= CHEST_COUNT; chest++)
    if (chestEarned(chest, progress) && !chestOpened(data, chest)) return chest;
  return null;
}
/** Stages left until the chest of the chapter the player is in. */
export const stagesToChest = ({ unlocked }: Pick<Progress, "unlocked">) =>
  CHAPTER_SIZE - ((unlocked - 1) % CHAPTER_SIZE);

const granted = (chests?: ChestRecord) =>
  (chests?.opened ?? []).reduce((sum, chest) => sum + chestHints(chest), 0);
export const freeHints = ({ chests }: Holder) =>
  Math.max(0, granted(chests) - (chests?.used ?? 0));
export function validChests(value: unknown): value is ChestRecord {
  if (!value || typeof value !== "object") return false;
  const { opened, used } = value as Partial<ChestRecord>;
  return (
    Array.isArray(opened) &&
    new Set(opened).size === opened.length &&
    opened.every((n) => Number.isInteger(n) && n >= 1 && n <= CHEST_COUNT) &&
    Number.isInteger(used) &&
    used! >= 0 &&
    used! <= granted(value as ChestRecord)
  );
}
export function openChest<T extends Holder>(
  data: T,
  progress: Progress,
  chest: number,
): T {
  if (
    !Number.isInteger(chest) ||
    chest < 1 ||
    chest > CHEST_COUNT ||
    !chestEarned(chest, progress) ||
    chestOpened(data, chest)
  )
    return data;
  return {
    ...data,
    chests: {
      opened: [...(data.chests?.opened ?? []), chest],
      used: data.chests?.used ?? 0,
    },
  };
}
export function spendHint<T extends Holder>(data: T): T {
  if (!data.chests || !freeHints(data)) return data;
  return { ...data, chests: { ...data.chests, used: data.chests.used + 1 } };
}
/** Beside the chapter's last stop, on the side the road leaves free. */
export function chestPlace(chest: number): Point {
  const stop = stageStop(chest * CHAPTER_SIZE);
  const inwards = stop.x > SCENE_WIDTH / 2 ? -1 : 1;
  return { x: stop.x + inwards * 190, y: stop.y - 83 };
}
