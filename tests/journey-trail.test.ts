import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import {
  chapterRoad,
  gateSide,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  stageStop,
  trailStops,
  trailTo,
} from "../src/domain/journey/trail";
import { CHAPTER_SIZE, JOURNEY_SIZE } from "../src/domain/journey/catalog";

const chapters = Array.from(
  { length: JOURNEY_SIZE / CHAPTER_SIZE },
  (_, i) => i + 1,
);
test("every stage has its own on-screen stop, also across chapter borders", () => {
  const stops = chapters.flatMap((chapter) => {
    assert.equal(trailStops(chapter).length, CHAPTER_SIZE);
    return trailStops(chapter).map((p) => {
      assert(p.x > SCENE_WIDTH * 0.18 && p.x < SCENE_WIDTH * 0.82);
      assert(p.y > 0 && p.y < SCENE_HEIGHT);
      return { x: p.x, y: p.y - chapter * SCENE_HEIGHT };
    });
  });
  stops.forEach((a, i) =>
    stops
      .slice(i + 1, i + 12)
      .forEach((b) => assert(Math.hypot(a.x - b.x, a.y - b.y) > 160)),
  );
});
test("the road never breaks between two chapters and no two wind alike", () => {
  for (const chapter of chapters.slice(1)) {
    const below = chapterRoad(chapter - 1).at(-1)!,
      above = chapterRoad(chapter)[0]!;
    assert.equal(below.y, 0);
    assert.equal(above.y, SCENE_HEIGHT);
    assert.equal(below.x, above.x);
    // The sign stands on the side the road leaves free.
    assert.equal(gateSide(chapter) === "left", above.x > SCENE_WIDTH / 2);
  }
  const shapes = chapters.map((c) =>
    chapterRoad(c)
      .map((p) => Math.round(p.x))
      .join(),
  );
  assert.equal(new Set(shapes).size, chapters.length);
});
test("the star walks an unbroken line to every next stop", () => {
  assert.deepEqual(trailTo(1), []);
  for (let stage = 2; stage <= JOURNEY_SIZE; stage++) {
    const line = trailTo(stage);
    assert(line.length > 5);
    assert.deepEqual(line.at(-1), stageStop(stage));
    line.slice(1).forEach((p, i) => {
      const step = Math.hypot(p.x - line[i]!.x, p.y - line[i]!.y);
      assert(step > 0 && step < 40, `stage ${stage}`);
    });
  }
});
test("every chapter has its own painted picture", () => {
  for (const chapter of chapters)
    assert(
      existsSync(
        new URL(
          `../assets/art/journey/chapter-${String(chapter).padStart(2, "0")}.jpg`,
          import.meta.url,
        ),
      ),
    );
});
