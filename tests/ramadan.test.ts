import assert from "node:assert/strict";
import test from "node:test";
import { eventIndex, questions } from "../src/domain/ramadan/event";
test("local Ramadan boundaries and Eid finale", () => {
  assert.equal(eventIndex(new Date(2027, 1, 7, 23, 59)), -1);
  assert.equal(eventIndex(new Date(2027, 1, 8)), 0);
  assert.equal(eventIndex(new Date(2027, 2, 8, 23)), 28);
  assert.equal(eventIndex(new Date(2027, 2, 9)), 29);
  assert.equal(eventIndex(new Date(2027, 2, 10)), -1);
});
test("thirty distinct sourced questions per language", () => {
  for (let l = 0; l < 4; l++) {
    assert.equal(new Set(questions.map((q) => q[1][l])).size, 30);
    for (const [ref, p, a, b] of questions) {
      assert.match(ref, /^\d+:\d+$/);
      assert.ok(p[l] && a[l] && b[l] && a[l] !== b[l]);
    }
  }
});
