import assert from "node:assert/strict";
import test from "node:test";
import {
  CHEST_COUNT,
  chestEarned,
  chestHints,
  chestPlace,
  freeHints,
  openChest,
  spendHint,
  stagesToChest,
  waitingChest,
  type ChestRecord,
} from "../src/domain/journey/chests";
import { CHAPTER_SIZE, JOURNEY_SIZE } from "../src/domain/journey/catalog";
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  stageStop,
} from "../src/domain/journey/trail";
import { emptyData, parseData } from "../src/storage/schema";
import { languages } from "../src/localization/language";
import { reminderText } from "../src/localization/reminder-presentation";

const at = (unlocked: number, finished = false) => ({ unlocked, finished });
type Holder = { chests?: ChestRecord };

test("a chest is earned by the tenth stage and opens exactly once", () => {
  const data: Holder = {};
  assert(!chestEarned(1, at(10)) && chestEarned(1, at(11)));
  assert.equal(openChest(data, at(10), 1), data);
  const opened = openChest(data, at(11), 1);
  assert.equal(freeHints(opened), 3);
  assert.equal(openChest(opened, at(11), 1), opened);
  assert.equal(waitingChest(opened, at(11)), null);
  assert.equal(waitingChest(opened, at(25)), 2);
  for (const chest of [0, 1.5, CHEST_COUNT + 1])
    assert.equal(openChest(data, at(JOURNEY_SIZE, true), chest), data);
});
test("the last chest waits for the last stage", () => {
  assert(!chestEarned(CHEST_COUNT, at(JOURNEY_SIZE)));
  assert(chestEarned(CHEST_COUNT, at(JOURNEY_SIZE, true)));
});
test("free hints never go below nothing and big chests hold more", () => {
  let data: Holder = openChest({}, at(11), 1);
  for (let i = 0; i < 5; i++) data = spendHint(data);
  assert.equal(freeHints(data), 0);
  assert.deepEqual(data.chests, { opened: [1], used: 3 });
  assert.equal(freeHints(openChest(data, at(21), 2)), 3);
  assert.equal(chestHints(5), 5);
  assert.equal(chestHints(4), 3);
});
test("the way to the next chest is counted inside the chapter", () => {
  assert.deepEqual(
    [1, 8, 10, 11, 20, 21].map((unlocked) => stagesToChest({ unlocked })),
    [10, 3, 1, 10, 1, 10],
  );
});
test("chests are saved, and a broken note about them never costs the rounds", () => {
  const data = { ...emptyData(), chests: { opened: [1, 2], used: 4 } };
  assert.deepEqual(parseData(JSON.stringify(data)).chests, data.chests);
  assert.equal(parseData(JSON.stringify(emptyData())).chests, undefined);
  for (const chests of [
    null,
    [],
    { opened: [1, 1], used: 0 },
    { opened: [16], used: 0 },
    { opened: [1], used: 4 },
    { opened: [1], used: -1 },
  ])
    assert.equal(
      parseData(JSON.stringify({ ...emptyData(), chests })).chests,
      undefined,
    );
});
test("every chest stands on the map beside the road, clear of the stops", () => {
  for (let chest = 1; chest <= CHEST_COUNT; chest++) {
    const place = chestPlace(chest);
    assert(place.x > SCENE_WIDTH * 0.12 && place.x < SCENE_WIDTH * 0.88);
    assert(place.y > -20 && place.y < SCENE_HEIGHT);
    for (let i = 0; i < 4; i++) {
      const stop = stageStop(chest * CHAPTER_SIZE - i);
      assert(
        Math.hypot(stop.x - place.x, stop.y - place.y) > 135,
        `chest ${chest}, stop ${i}`,
      );
    }
  }
});
test("chest reminders are complete and short in every language", () => {
  for (const language of languages)
    for (const message of [
      { kind: "chest", left: 2 },
      { kind: "chestReady" },
    ] as const) {
      const { title, body } = reminderText(language, message);
      assert(!/[{}]/.test(title + body));
      assert(title.length <= 45 && body.length <= 80, body);
    }
});
