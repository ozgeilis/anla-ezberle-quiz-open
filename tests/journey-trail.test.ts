import assert from "node:assert/strict";
import test from "node:test";
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  trailStops,
} from "../src/domain/journey/trail";
import { CHAPTER_SIZE } from "../src/domain/journey/catalog";

test("a chapter has one separate, on-screen stop per stage", () => {
  assert.equal(trailStops.length, CHAPTER_SIZE);
  for (const stop of trailStops) {
    // Tall phones crop the sides of the 2:3 scene; stops stay in the safe band.
    assert(stop.x > SCENE_WIDTH * 0.2 && stop.x < SCENE_WIDTH * 0.8);
    assert(stop.y > 0 && stop.y < SCENE_HEIGHT * 0.92);
  }
  trailStops.forEach((a, i) =>
    trailStops
      .slice(i + 1)
      .forEach((b) => assert(Math.hypot(a.x - b.x, a.y - b.y) > 140)),
  );
});
