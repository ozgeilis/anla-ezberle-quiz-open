import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { homeSize } from "../src/features/home/size";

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
  assert.match(read("HomeFacts"), /"\/ranking"[\s\S]*"\/achievements"/);
  assert.match(read("HomeScreen"), /<HomeQuests[\s\S]*home\.help\.rules/);
  assert.match(read("HomeQuests"), /<ExtraQuest/);
});
test("shorter phones get smaller rows", () => {
  // Heights left for Home by a 548, a 592 and an 814 point tall window.
  assert.deepEqual([483, 527, 749].map(homeSize), ["small", "medium", "large"]);
});
test("Home asks for no ad that nobody will see", () => {
  assert.doesNotMatch(read("HomeScreen"), /AdBanner/);
  assert.match(read("ExtraQuest"), /if \(!done && played\) ads\.prepareReward/);
});
