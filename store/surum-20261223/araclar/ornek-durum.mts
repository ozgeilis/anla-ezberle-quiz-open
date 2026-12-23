/**
 * Demo progress for store screenshots, played through the real game engine.
 *   pnpm exec tsx store/surum-20261223/araclar/ornek-durum.mts <out-dir> [stage]
 * Writes value.json, an iOS RCTAsyncLocalStorage_V1 folder and an Android
 * SQLite script. For simulators and emulators only, never a real player's phone.
 */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gameQuestion } from "../../../src/content/questions/registry";
import {
  advanceQuestion,
  answerQuestion,
  createSession,
  finishSession,
} from "../../../src/domain/game/engine";
import type { FreeActivity } from "../../../src/domain/journey/activities";
import {
  appendGame,
  emptyData,
  parseData,
  STORAGE_KEY,
} from "../../../src/storage/schema";

const DAY = 86_400_000;
/** Mixed results: a believable player, not a flawless one. */
const pattern = [10, 9, 10, 8, 10, 7, 9, 10, 8, 10, 9, 6, 10];
export function demoState(stage = 24, name = "Elif", nowMs = Date.now()) {
  let data = emptyData();
  data = { ...data, profile: { ...data.profile, name, avatar: 6 } };
  const plan: { stage?: number; activity?: FreeActivity }[] = [];
  const games: FreeActivity[] = ["word", "blank", "truefalse", "puzzle"];
  for (let n = 1; n < stage; n++) {
    plan.push({ stage: n });
    if (n % 3 === 0) plan.push({ activity: games[(n / 3) % 4] });
  }
  // The last week, with the newest round a few minutes ago.
  const perDay = Math.ceil(plan.length / 7);
  plan.forEach((item, i) => {
    const day = Math.floor(i / perDay),
      last = Math.floor((plan.length - 1) / perDay);
    const slot = i % perDay,
      size = day === last ? plan.length - day * perDay : perDay;
    let now = nowMs - (last - day) * DAY - (size - slot) * 6 * 60_000;
    let s = createSession("mixed", undefined, now, {
      ...(item.stage
        ? { journeyStage: item.stage }
        : { activity: item.activity }),
      history: data.games,
      timed: true,
    });
    const right = pattern[i % pattern.length]!;
    for (let q = 0; q < 10; q++) {
      const answer = gameQuestion(s, s.questionIds[q]!)!.correct;
      s = answerQuestion(s, q < right ? answer : (answer + 1) % 2, now + 6_000);
      if (q < 9) s = advanceQuestion(s, (now += 14_000));
    }
    data = appendGame(data, finishSession(s));
  });
  const value = JSON.stringify(data);
  parseData(value);
  return { key: STORAGE_KEY, value };
}
if (process.argv[1]?.endsWith("ornek-durum.mts")) {
  const out = process.argv[2];
  if (!out) throw Error("Output folder required");
  const { key, value } = demoState(Number(process.argv[3] ?? 24));
  const ios = join(out, "RCTAsyncLocalStorage_V1");
  mkdirSync(ios, { recursive: true });
  writeFileSync(join(out, "value.json"), value);
  // AsyncStorage keeps long values beside the manifest, named by the key's MD5.
  writeFileSync(join(ios, "manifest.json"), JSON.stringify({ [key]: null }));
  writeFileSync(join(ios, createHash("md5").update(key).digest("hex")), value);
  const quote = (text: string) => `'${text.replaceAll("'", "''")}'`;
  writeFileSync(
    join(out, "android.sql"),
    `CREATE TABLE IF NOT EXISTS catalystLocalStorage (key TEXT PRIMARY KEY, value TEXT NOT NULL);\nINSERT OR REPLACE INTO catalystLocalStorage VALUES (${quote(key)}, ${quote(value)});\n`,
  );
  console.log(`Demo state ready in ${out}`);
}
