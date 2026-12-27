import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeRankedEntries } from "../src/features/ranking/leaderboard";
import { rankingReadiness } from "../src/features/ranking/readiness";
import type { LeaderboardEntry } from "../src/features/online/types";
const entry = (id: string, rank: number, xp = 0): LeaderboardEntry => ({
  rank,
  games: 1,
  xp,
  player: { id, username: id, name: id, avatar: 0, xp, level: 1 },
});
test("global participation does not override visibility and zero-XP completed games qualify", () => {
  const self = {
    optIn: true,
    discoverable: false,
    username: "player",
    xp: 0,
    games: 1,
    entry: null,
  };
  assert.equal(rankingReadiness(self, "global").visibility, false);
  assert.equal(rankingReadiness(self, "global").verifiedGame, true);
  assert.ok(Object.values(rankingReadiness(self, "friends")).every(Boolean));
  assert.ok(
    Object.values(
      rankingReadiness({ ...self, discoverable: true }, "global"),
    ).every(Boolean),
  );
  assert.equal(
    rankingReadiness({ ...self, username: null }, "global").username,
    false,
  );
  assert.equal(
    rankingReadiness({ ...self, optIn: false }, "global").participation,
    false,
  );
  assert.equal(
    rankingReadiness({ ...self, games: 0 }, "global").verifiedGame,
    false,
  );
});
test("leaderboard pages retain authoritative ranks and replace duplicate IDs without inventing points", () => {
  const first = [entry("a", 1, 400), entry("b", 2, 350)];
  const next = [entry("b", 3, 350), entry("c", 4, 0)];
  const all = mergeRankedEntries(first, next);
  assert.equal(all.length, 3);
  assert.deepEqual(
    all.map((e) => e.rank),
    [1, 3, 4],
  );
  assert.equal(all[2]?.player.xp, 0);
  assert.equal(first[1]?.rank, 2);
  assert.deepEqual(mergeRankedEntries([], []), []);
});
