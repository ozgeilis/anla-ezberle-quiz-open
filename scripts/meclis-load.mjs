// A full room at its busiest, against the LOCAL database only: 30 people join,
// answer in the same instant while everybody keeps asking for the state.
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { join } from "node:path";
const require = createRequire(import.meta.url),
  { Pool } = require(
    join(process.env.RUNNER_TEMP, "visual-node/node_modules/pg"),
  );
const url = new URL(
  process.env.MECLIS_PG ?? "postgres://postgres@127.0.0.1:5499/q",
);
assert(["127.0.0.1", "localhost"].includes(url.hostname), "local only");
const pool = new Pool({ connectionString: url.href, max: 20 });
const host = randomUUID(),
  times = [];
async function call(actor, ip, operation, body) {
  const db = await pool.connect(),
    from = performance.now();
  try {
    await db.query("BEGIN");
    await db.query(
      "SELECT set_config('request.jwt.claims',$1,true),set_config('request.jwt.claim.sub',$2,true),set_config('request.headers',$3,true)",
      [
        JSON.stringify(
          actor ? { sub: actor, role: "authenticated" } : { role: "anon" },
        ),
        actor ?? "",
        JSON.stringify({ "cf-connecting-ip": ip }),
      ],
    );
    await db.query(`SET LOCAL ROLE ${actor ? "authenticated" : "anon"}`);
    const { rows } = await db.query("SELECT public.meclis_command($1,$2) v", [
      operation,
      JSON.stringify(body),
    ]);
    await db.query("COMMIT");
    times.push(performance.now() - from);
    return rows[0].v;
  } catch (e) {
    await db.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    db.release();
  }
}
const fine = (r) => {
  assert(!r.error, JSON.stringify(r));
  return r.room ?? r;
};
try {
  await pool.query("UPDATE quiz_private.meclis_config SET enabled=true");
  await pool.query(
    "INSERT INTO auth.users(id,email_confirmed_at,is_anonymous) VALUES($1,now(),false)",
    [host],
  );
  await pool.query(
    "INSERT INTO quiz_private.player_profiles(id,display_name,username,access_enabled) VALUES($1,'Yük','yuk_testi',true)",
    [host],
  );
  const questions = Array.from({ length: 3 }, (_, i) => ({
    c: 1,
    t: { tr: { q: `Soru ${i}`, o: ["A", "B", "C", "D"] } },
  }));
  let room = fine(
    await call(host, "198.51.100.1", "create", {
      requestId: randomUUID(),
      title: "Yük",
      theme: "own",
      custom: true,
      sharedScreen: true,
      autoNext: true,
      seconds: 10,
      teams: [],
      questions,
    }),
  );
  const { id: roomId, code } = room;
  // Everybody behind one home router: the same address for all of them.
  const people = Array.from({ length: 31 }, (_, i) => ({
    token: randomBytes(32).toString("hex"),
    name: `Oyuncu ${i + 1}`,
  }));
  const joined = await Promise.all(
    people.map((p) =>
      call(null, "198.51.100.2", "join", { code, ...p, avatar: 1 }),
    ),
  );
  const out = joined.filter((r) => r.error);
  assert.deepEqual(
    out.map((r) => r.error),
    ["ROOM_FULL"],
    "exactly 30 fit",
  );
  const inside = people.filter((_, i) => !joined[i].error);
  fine(await call(host, "198.51.100.1", "start", { roomId }));
  for (let position = 1; position <= 3; position++) {
    for (;;) {
      room = fine(await call(host, "198.51.100.1", "get", { roomId }));
      if (room.phase === "answer" && room.position === position) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    const answers = inside.flatMap((p, i) => [
      call(null, "198.51.100.2", "answer", {
        roomId,
        token: p.token,
        position,
        choice: i % 4,
      }),
      // The same answer twice, as after a lost reply.
      call(null, "198.51.100.2", "answer", {
        roomId,
        token: p.token,
        position,
        choice: i % 4,
      }),
      call(null, "198.51.100.2", "get", { roomId, token: p.token }),
    ]);
    (await Promise.all(answers)).forEach(fine);
    room = fine(await call(host, "198.51.100.1", "get", { roomId }));
    assert.equal(room.phase, "reveal", "all answered closes the question");
    assert.equal(
      room.choices.reduce((a, b) => a + b, 0),
      30,
      "one answer each",
    );
  }
  const { rows } = await pool.query(
    "SELECT count(*)::int n,sum(correct)::int right FROM quiz_private.meclis_players WHERE room_id=$1",
    [roomId],
  );
  assert.equal(rows[0].n, 30);
  assert.equal(rows[0].right, inside.filter((_, i) => i % 4 === 1).length * 3);
  await call(host, "198.51.100.1", "close", { roomId });
  times.sort((a, b) => a - b);
  console.log(
    `meclis load: ok, ${times.length} calls, median ${times[times.length >> 1].toFixed(0)} ms, slowest ${times.at(-1).toFixed(0)} ms`,
  );
} finally {
  await pool.end();
}
