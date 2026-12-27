// Hands the road's geometry to scripts/paint-journey.py.
import { writeFileSync } from "node:fs";
import { CHAPTER_SIZE, JOURNEY_SIZE } from "../src/domain/journey/catalog";
import { chapterRoad, gateSide, trailStops } from "../src/domain/journey/trail";
const chapters = Array.from(
  { length: JOURNEY_SIZE / CHAPTER_SIZE },
  (_, i) => ({
    road: chapterRoad(i + 1).map((p) => [p.x, p.y]),
    stops: trailStops(i + 1).map((p) => [p.x, p.y]),
    gate: gateSide(i + 1),
  }),
);
writeFileSync(process.argv[2]!, JSON.stringify(chapters));
