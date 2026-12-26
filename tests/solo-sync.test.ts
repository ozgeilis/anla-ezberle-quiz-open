import test from "node:test";
import assert from "node:assert/strict";
import { demoState } from "../store/surum-20261223/araclar/ornek-durum.mts";
import { rewardSummary } from "../src/domain/scoring/rewards";
import {
  pendingBatches,
  soloRounds,
  SYNC_BATCH,
} from "../src/features/ranking/soloRounds";
import { parseData } from "../src/storage/schema";

const { games } = parseData(demoState(24, "Elif", 1_800_000_000_000).value);
test("reported rounds add up to exactly the XP shown on the phone", () => {
  const rounds = soloRounds(games);
  assert.equal(
    rounds.reduce((sum, [, xp]) => sum + xp, 0),
    rewardSummary(games),
  );
  assert.equal(new Set(rounds.map(([id]) => id)).size, rounds.length);
  for (const [id, xp, at] of rounds) {
    assert.match(id, /^(quiz-[A-Za-z0-9_-]{5,100}|quest-\d{5})$/);
    assert.ok(xp >= 0 && xp <= 100 && xp % 10 === 0);
    assert.match(String(at), /^\d{13}$/);
  }
});
test("only new rounds are sent, newest first and within the request limit", () => {
  const all = pendingBatches(games, new Set()).flat();
  assert.deepEqual(
    all.map(([, , at]) => at),
    all.map(([, , at]) => at).sort((a, b) => b - a),
  );
  const known = new Set(all.slice(1).map(([id]) => id));
  assert.deepEqual(pendingBatches(games, known), [[all[0]]]);
  assert.deepEqual(pendingBatches(games, new Set(all.map(([id]) => id))), []);
  const longest = Array.from({ length: SYNC_BATCH }, (_, i) => [
    `quiz-1800000000000-${1000 + i}-abcdefgh`,
    100,
    1_800_000_000_000,
  ]);
  const size = JSON.stringify({
    operation: "solo_sync",
    body: { rounds: longest },
  }).length;
  assert.ok(size < 4096, `${size}`);
});
