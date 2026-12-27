import test from "node:test";
import assert from "node:assert/strict";
import { demoState } from "../store/surum-20261223/araclar/ornek-durum.mts";
import { openFor, openLast, OWNERS_KEY } from "../src/storage/owners";
import { STORAGE_KEY } from "../src/storage/schema";

const A = "00000000-0000-4000-8000-00000000000a",
  B = "00000000-0000-4000-8000-00000000000b",
  played = demoState(24, "Elif", 1_800_000_000_000).value,
  marker = (actor: string) => `@anla-quiz-online/solo-sync/v1/${actor}`;
function phone(entries: Record<string, string> = {}) {
  const values = new Map(Object.entries(entries));
  return {
    values,
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => void values.set(key, value),
    getAllKeys: async () => [...values.keys()],
  };
}
async function opened(...args: Parameters<typeof openFor>) {
  const result = await openFor(...args);
  if ("ask" in result) throw new assert.AssertionError({ message: "asked" });
  return result;
}
test("switching accounts never shows or changes the other account's progress", async () => {
  const p = phone({ [STORAGE_KEY]: played });
  const a = await opened(p, A);
  assert.ok(a.data.games.length > 0);
  const b = await opened(p, B);
  assert.equal(b.data.games.length, 0);
  assert.equal(b.data.profile.name, "Oyuncu");
  assert.equal(b.data.profile.theme, a.data.profile.theme);
  assert.notEqual(b.key, a.key);
  const back = await opened(p, A);
  assert.deepEqual(back.data, a.data);
  assert.equal(p.values.get(STORAGE_KEY), played);
});
test("signing out and restarting keeps the last account's progress open", async () => {
  const p = phone({ [STORAGE_KEY]: played });
  assert.equal((await openLast(p)).owner, null);
  await opened(p, A);
  assert.equal((await openLast(p)).owner, A);
  await opened(p, B);
  const last = await openLast(p);
  assert.equal(last.owner, B);
  assert.equal(last.data.games.length, 0);
});
test("a guest's progress goes to the first account made on the phone", async () => {
  const p = phone({ [STORAGE_KEY]: played, [marker(A)]: "[]" });
  assert.ok((await opened(p, A)).data.games.length > 0);
});
test("a phone already used by several accounts asks instead of guessing", async () => {
  const p = phone({
    [STORAGE_KEY]: played,
    [marker(A)]: "[]",
    [marker(B)]: "[]",
  });
  assert.ok("ask" in (await openFor(p, B)));
  assert.equal(p.values.has(OWNERS_KEY), false);
  assert.equal((await opened(p, B, false)).data.games.length, 0);
  assert.equal((await opened(p, B)).data.games.length, 0);
  // B's empty progress is on screen now; the question is about the old rounds.
  const question = await openFor(p, A);
  assert.ok("ask" in question && question.ask === A && question.games.length);
  assert.ok((await opened(p, A, true)).data.games.length > 0);
  assert.equal((await opened(p, B)).data.games.length, 0);
  assert.equal(p.values.get(STORAGE_KEY), played);
});
test("damaged records stop the switch and stay untouched", async () => {
  const p = phone({ [STORAGE_KEY]: "{broken" });
  await assert.rejects(openFor(p, A));
  assert.equal(p.values.size, 1);
  const q = phone({ [STORAGE_KEY]: played, [OWNERS_KEY]: '{"version":2}' });
  await assert.rejects(openFor(q, A));
  await assert.rejects(openLast(q));
});
