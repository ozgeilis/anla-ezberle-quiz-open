import test from "node:test";
import assert from "node:assert/strict";
import { lastChanceOffer } from "../src/features/journey/lastChanceAds";
import { journeyMessages } from "../src/localization/journey-messages";

const base = { watched: 0, started: false, ready: false, waitedOut: false };
test("one button offers the ads; a finished set opens the chance", () => {
  assert.equal(lastChanceOffer({ ...base, ready: true }), "watch");
  const second = { ...base, watched: 1, started: true };
  assert.equal(lastChanceOffer(second), "loading");
  assert.equal(lastChanceOffer({ ...second, ready: true }), "watch");
  assert.equal(lastChanceOffer({ ...second, watched: 2, ready: true }), "free");
});
test("a missing ad never blocks the chance, a dismissed one does not grant it", () => {
  assert.equal(lastChanceOffer(base), "free");
  assert.equal(lastChanceOffer({ ...base, started: true }), "loading");
  assert.equal(
    lastChanceOffer({ ...base, watched: 1, started: true, waitedOut: true }),
    "free",
  );
});
test("the button carries no number, the line above it does", () => {
  for (const language of ["tr", "en"] as const) {
    const text = journeyMessages[language];
    assert(!/\d|\{/.test(text["rescue.watch"]));
    // AdMob asks for the number of ads to be stated before they start.
    assert(text["rescue.terms"].includes("{count}"));
  }
});
