import assert from "node:assert/strict";
import test from "node:test";
import { drawMeclis, meclisPool, meclisThemes } from "../src/content/meclis";
import {
  cleanName,
  draftProblem,
  fromDraft,
  isMeclisCode,
  MECLIS_COUNTS,
  toDraft,
  validName,
} from "../src/domain/meclis/model";
import { meclisMessages } from "../src/localization/meclis-messages";
const values = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

test("every Bilgi Meclisi text exists in three languages with the same values", () => {
  const { tr, en, az } = meclisMessages;
  for (const other of [en, az]) {
    assert.deepEqual(Object.keys(other).sort(), Object.keys(tr).sort());
    for (const key of Object.keys(tr) as (keyof typeof tr)[]) {
      assert(other[key].trim(), key);
      assert.deepEqual(values(other[key]), values(tr[key]), key);
    }
  }
  for (const text of [tr, en, az].flatMap((x) => Object.values(x)))
    assert.doesNotMatch(text, /kahoot/i);
});
test("every ready topic fills a game with complete questions", () => {
  for (const theme of meclisThemes) {
    const pool = meclisPool(theme);
    assert(pool.length >= MECLIS_COUNTS[1]!, `${theme} has ${pool.length}`);
    const { ids, questions } = drawMeclis(
      theme,
      Math.min(30, pool.length),
      [],
      () => 0.42,
    );
    assert.equal(new Set(ids).size, ids.length, `${theme} repeats`);
    for (const { t, c } of questions)
      for (const language of ["tr", "en", "az", "ar"] as const) {
        const text = t[language]!;
        assert(text.q.trim() && text.q.length <= 240, text.q);
        assert.equal(text.o.length, 4);
        assert.equal(
          new Set(text.o.map((x) => x.trim().toLocaleLowerCase(language))).size,
          4,
          `${language}: ${text.q}`,
        );
        assert(text.o[c]?.trim());
      }
  }
});
test("the marked choice is the bank's right answer after the options are mixed", () => {
  for (const theme of meclisThemes) {
    const bank = new Map(meclisPool(theme).map((q) => [q.id, q]));
    const { ids, questions } = drawMeclis(theme, 10);
    questions.forEach(({ t, c }, i) => {
      const q = bank.get(ids[i]!)!;
      const right = q.options.find((o) => o.id === q.correctOptionId)!;
      assert.equal(t.tr!.o[c], right.text);
    });
  }
});
test("a new game prefers questions this host has not used lately", () => {
  const first = drawMeclis("ramadan", 10);
  const second = drawMeclis("ramadan", 10, first.ids);
  assert(!second.ids.some((id) => first.ids.includes(id)));
  // A small topic repeats rather than coming up short.
  const all = meclisPool("kandil").map((q) => q.id);
  assert.equal(drawMeclis("kandil", 10, all).ids.length, 10);
});
test("room codes and nicknames are checked before they are sent", () => {
  assert(isMeclisCode("012345"));
  for (const bad of ["12345", "1234567", "12a456", ""])
    assert(!isMeclisCode(bad), bad);
  assert.equal(cleanName("  Ayşe   Nur "), "Ayşe Nur");
  assert(validName("Ali"));
  assert(!validName("A"));
  assert(!validName("<b>Ali"));
  assert(!validName("x".repeat(17)));
});
test("an own question keeps its right answer when empty options are dropped", () => {
  const draft = { q: " Soru? ", options: ["", "Bir", "", "İki"], correct: 3 };
  assert.equal(draftProblem(draft), null);
  const saved = fromDraft(draft, "tr");
  assert.deepEqual(saved.t.tr!.o, ["Bir", "İki"]);
  assert.equal(saved.c, 1);
  assert.equal(toDraft(saved).correct, 1);
  assert.equal(draftProblem({ ...draft, q: " " }), "question");
  assert.equal(draftProblem({ ...draft, correct: 0 }), "options");
  assert.equal(
    draftProblem({ ...draft, options: ["Bir", "bir ", "", ""], correct: 0 }),
    "same",
  );
});
