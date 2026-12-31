import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { homeSize } from "../src/features/home/size";
import { homeButton } from "../src/theme/palette";

const read = (file: string) =>
  readFileSync(`src/features/home/${file}.tsx`, "utf8");

test("the journey is the only big button on Home", () => {
  const home = read("HomeScreen"),
    journey = read("HomeJourney");
  assert.doesNotMatch(home, /journey\.quick|quickPlay|HomeGames/);
  assert.match(home, /<HomeJourney/);
  assert.match(journey, /journey\.continue[\s\S]*variant="coral"/);
  assert.match(journey, /push\("\/journey"\)/);
});
test("every other way in is still on Home", () => {
  assert.match(read("HomeWays"), /"\/meclis"[\s\S]*"daily"[\s\S]*"\/live"/);
  assert.match(read("HomeScreen"), /<HomeQuests/);
  assert.match(read("HomeQuests"), /<ExtraQuest/);
});
test("the window on Home shows the player's real place on the map", () => {
  assert.match(read("HomeJourney"), /<HomeMap[\s\S]*progress=\{p\}/);
  assert.match(read("HomeMap"), /stageStop\(p\.unlocked\)/);
  assert.match(read("HomeMap"), /direction: "ltr"/);
});
test("game buttons are solid and readable", () => {
  const channel = (hex: string, at: number) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const light = (hex: string) =>
    0.2126 * channel(hex, 1) +
    0.7152 * channel(hex, 3) +
    0.0722 * channel(hex, 5);
  const contrast = (a: string, b: string) => {
    const [x, y] = [light(a), light(b)].sort((m, n) => n - m);
    return (x! + 0.05) / (y! + 0.05);
  };
  for (const [tone, look] of Object.entries(homeButton)) {
    for (const fill of look.fill)
      assert(contrast(look.ink, fill) >= 4.5, `${tone} ${fill}`);
    assert(contrast(look.symbol, "#FFFFFF") >= 3, tone);
  }
});
test("shorter phones get smaller rows", () => {
  // Heights left for Home by a 548, a 592 and an 814 point tall window.
  assert.deepEqual([483, 527, 749].map(homeSize), ["small", "medium", "large"]);
});
test("Home asks for no ad that nobody will see", () => {
  assert.doesNotMatch(read("HomeScreen"), /AdBanner/);
  assert.match(read("ExtraQuest"), /if \(!done && played\) ads\.prepareReward/);
});
