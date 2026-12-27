import { CHAPTER_SIZE, JOURNEY_SIZE } from "./catalog";

/**
 * One road from stage 1 to the last. Every chapter shows a 1024 × 1536 window
 * of the same painted world; y grows downwards inside a chapter and the road
 * leaves at the top exactly where the next chapter picks it up. The paintings
 * come from scripts/paint-journey.py, which reads this same geometry.
 */
export const SCENE_WIDTH = 1024;
export const SCENE_HEIGHT = 1536;
export type Point = { x: number; y: number };
const CHAPTERS = JOURNEY_SIZE / CHAPTER_SIZE;

/** Repeatable noise between 0 and 1. */
const chance = (n: number) => {
  let v = Math.imul(n + 77, 2654435761) >>> 0;
  v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0;
  return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
};
/** Long and short bends take turns, so no two chapters wind alike. */
const swings = [3, 4, 3, 3, 4, 3, 4, 3, 3, 4, 3, 4, 3, 3, 3];
/** The road ends inside the golden gate, this far below the upper edge. */
export const SUMMIT = 336;
const lengthOf = (c: number) =>
  SCENE_HEIGHT - (c === CHAPTERS - 1 ? SUMMIT : 0);
/** Every place where the road turns back, over the whole world. */
const turns: Point[] = [];
let side = 1;
for (let c = 0; c < CHAPTERS; c++) {
  const count = swings[c % swings.length]!;
  for (let i = 0; i < count; i++) {
    const reach = 215 + 95 * chance(turns.length * 3 + 1),
      shift = i ? (chance(turns.length * 7 + 2) - 0.5) * 90 : 0;
    turns.push({
      x: SCENE_WIDTH / 2 + side * reach,
      // Counted from the start of the journey, upwards.
      y: c * SCENE_HEIGHT + (i / count) * lengthOf(c) + shift,
    });
    side = -side;
  }
}
turns.push({
  x: SCENE_WIDTH / 2,
  y: CHAPTERS * SCENE_HEIGHT - SUMMIT,
});
/** Where the road is at one height of the whole world. */
function roadX(height: number) {
  let n = 0;
  while (n < turns.length - 2 && turns[n + 1]!.y <= height) n++;
  const a = turns[n]!,
    b = turns[n + 1]!;
  const t = Math.max(0, Math.min(1, (height - a.y) / (b.y - a.y)));
  return a.x + ((b.x - a.x) * (1 - Math.cos(Math.PI * t))) / 2;
}
const STEP = 8;
/** The road inside one chapter, bottom to top, in that chapter's window. */
export function chapterRoad(chapter: number): Point[] {
  const base = (chapter - 1) * SCENE_HEIGHT;
  return Array.from({ length: lengthOf(chapter - 1) / STEP + 1 }, (_, i) => ({
    x: roadX(base + i * STEP),
    y: SCENE_HEIGHT - i * STEP,
  }));
}
function measure(line: readonly Point[]) {
  const at = [0];
  for (let i = 1; i < line.length; i++)
    at.push(
      at[i - 1]! +
        Math.hypot(line[i]!.x - line[i - 1]!.x, line[i]!.y - line[i - 1]!.y),
    );
  return at;
}
/** Room for the chapter's sign, in stop distances. */
const GATE = 1.3;
const placed = new Map<number, readonly Point[]>();
/** Ten stops, evenly spaced along the road rather than by height. */
export function trailStops(chapter: number): readonly Point[] {
  let stops = placed.get(chapter);
  if (!stops) {
    const line = chapterRoad(chapter),
      at = measure(line);
    const gap = at.at(-1)! / (CHAPTER_SIZE - 1 + GATE);
    stops = Array.from({ length: CHAPTER_SIZE }, (_, i) => {
      const goal = (GATE / 2 + i) * gap;
      const n = at.findIndex((length) => length >= goal);
      return line[n]!;
    });
    placed.set(chapter, stops);
  }
  return stops;
}
export const chapterOf = (stage: number) => Math.ceil(stage / CHAPTER_SIZE);
/** A stop inside its own chapter's window. */
export const stageStop = (stage: number) =>
  trailStops(chapterOf(stage))[(stage - 1) % CHAPTER_SIZE]!;
/**
 * The road that leads to a stop from the one before it, in the window of the
 * later one. Between chapters it starts below that window's lower edge.
 */
export function trailTo(stage: number): Point[] {
  if (stage < 2 || stage > JOURNEY_SIZE) return [];
  const chapter = chapterOf(stage),
    before = chapterOf(stage - 1);
  const end = stageStop(stage),
    start = stageStop(stage - 1);
  const line = chapterRoad(chapter);
  if (before === chapter)
    return line.filter((p) => p.y <= start.y && p.y >= end.y);
  return [
    ...chapterRoad(before)
      .filter((p) => p.y <= start.y && p.y > 0)
      .map((p) => ({ x: p.x, y: p.y + SCENE_HEIGHT })),
    ...line.filter((p) => p.y >= end.y),
  ];
}
/** The side of a chapter's lower edge the road leaves free for its sign. */
export const gateSide = (chapter: number) =>
  chapterRoad(chapter)[0]!.x > SCENE_WIDTH / 2 ? "left" : "right";
