/** Trail geometry in the 1024 × 1536 coordinate space of the landscape art. */
export const SCENE_WIDTH = 1024;
export const SCENE_HEIGHT = 1536;
export type Point = { x: number; y: number };
/** Ten stops of one chapter, from the foreground up towards the pavilion. */
export const trailStops: readonly Point[] = [
  { x: 262, y: 1352 },
  { x: 452, y: 1262 },
  { x: 640, y: 1172 },
  { x: 770, y: 1040 },
  { x: 580, y: 962 },
  { x: 388, y: 878 },
  { x: 340, y: 716 },
  { x: 530, y: 652 },
  { x: 716, y: 570 },
  { x: 574, y: 442 },
];
const stop = (n: number) => trailStops[n - 1]!;
const spine: Point[] = [
  { x: 520, y: 1600 },
  { x: 330, y: 1530 },
  { x: 190, y: 1450 },
  stop(1),
  stop(2),
  stop(3),
  { x: 800, y: 1112 },
  stop(4),
  stop(5),
  stop(6),
  { x: 268, y: 800 },
  stop(7),
  stop(8),
  stop(9),
  { x: 740, y: 500 },
  stop(10),
  { x: 520, y: 392 },
  { x: 640, y: 350 },
  { x: 790, y: 318 },
  { x: 896, y: 240 },
];
/** Catmull–Rom samples: the trail passes exactly through every stop. */
function samples(points: Point[], steps = 14) {
  const out: Point[] = [];
  for (let n = 0; n < points.length - 1; n++) {
    const p0 = points[n - 1] ?? points[n]!,
      p1 = points[n]!,
      p2 = points[n + 1]!,
      p3 = points[n + 2] ?? p2;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const at = (k: "x" | "y") =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push({ x: at("x"), y: at("y") });
    }
  }
  return [...out, points.at(-1)!];
}
/** The road between two neighbouring stops, from the first to the second. */
export function trailBetween(from: number, to: number): Point[] {
  const line = samples(spine, 6);
  const at = (n: number) => spine.indexOf(stop(n)) * 6;
  return line.slice(at(from), at(to) + 1);
}
/** A ribbon that narrows with distance, like a real road on a hillside. */
function ribbon(grow: number, drop: number) {
  const line = samples(spine);
  const left: string[] = [],
    right: string[] = [];
  line.forEach((p, n) => {
    const before = line[Math.max(0, n - 1)]!,
      after = line[Math.min(line.length - 1, n + 1)]!;
    const dx = after.x - before.x,
      dy = after.y - before.y,
      length = Math.hypot(dx, dy) || 1;
    const depth = Math.max(0, Math.min(1, (p.y - 240) / 1200));
    const half = 7 + 31 * Math.pow(depth, 0.8) + grow;
    const nx = (-dy / length) * half,
      ny = (dx / length) * half * 0.86;
    left.push(`${(p.x + nx).toFixed(1)},${(p.y + ny + drop).toFixed(1)}`);
    right.push(`${(p.x - nx).toFixed(1)},${(p.y - ny + drop).toFixed(1)}`);
  });
  return `M${left.join("L")}L${right.reverse().join("L")}Z`;
}
export const trailShadow = ribbon(4, 17);
export const trailEdge = ribbon(2.5, 9);
export const trailSurface = ribbon(0, 0);
