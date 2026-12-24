import test from "node:test";
import assert from "node:assert/strict";
import { lastChanceOffer } from "../src/features/journey/lastChanceAds";

const base = { watched: 0, started: false, ready: false, waitedOut: false };
test("the last chance takes two separately started ads", () => {
  assert.equal(lastChanceOffer({ ...base, ready: true }), "watch");
  const first = { ...base, watched: 1, started: true };
  assert.equal(lastChanceOffer(first), "loading");
  assert.equal(lastChanceOffer({ ...first, ready: true }), "next");
  assert.equal(lastChanceOffer({ ...first, watched: 2, ready: true }), "free");
});
test("a missing ad never blocks the chance, a dismissed one does not grant it", () => {
  assert.equal(lastChanceOffer(base), "free");
  assert.equal(lastChanceOffer({ ...base, started: true }), "loading");
  assert.equal(
    lastChanceOffer({ ...base, watched: 1, started: true, waitedOut: true }),
    "free",
  );
});
