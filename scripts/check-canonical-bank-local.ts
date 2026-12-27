// Schema-only copy into an isolated local database. No hosted connection,
// account export, Edge deployment, scheduler change or real data is performed.
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import {
  buildOnlineContentRows,
  buildOnlineSeedSql,
  canonicalBankForExport,
} from "./online-content-export";
import { liveContentSql } from "./live-content";
import { legacyServerSeed } from "../tests/fixtures/content/legacy-server-content";
const output = resolve(process.argv[2] ?? "");
if (
  !isAbsolute(process.argv[2] ?? "") ||
  !relative(process.cwd(), output).startsWith(".." + sep)
)
  throw Error("Private output outside repository required");
mkdirSync(output, { recursive: true, mode: 0o700 });
// Follow the configured ephemeral project instead of a developer's old AVD
// workspace. CI starts exactly this project and has no hosted credentials.
const projectId = readFileSync("supabase/config.toml", "utf8").match(
  /^project_id\s*=\s*"([a-zA-Z0-9_-]+)"/m,
)?.[1];
if (!projectId) throw Error("Local Supabase project_id is missing");
const container =
  process.env.SAFETY_LOCAL_CONTAINER ?? `supabase_db_${projectId}`;
if (!/^supabase_db_[a-zA-Z0-9_-]+$/.test(container))
  throw Error("Local Supabase container required");
const db = `anla_canonical_v73_${Date.now()}`;
const docker = (args: string[], input?: string) => {
  const result = spawnSync("docker", args, {
    input,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error || result.status !== 0)
    throw Error(result.stderr || "Local Docker command failed");
  return result.stdout + (args.includes("psql") ? result.stderr : "");
};
const sql = (query: string, database = db) =>
  docker(
    [
      "exec",
      "-i",
      container,
      "psql",
      "-U",
      "supabase_admin",
      "-d",
      database,
      "-v",
      "ON_ERROR_STOP=1",
      "-At",
    ],
    query,
  );
try {
  if (
    sql(
      "SELECT to_regclass('storage.s3_multipart_uploads') IS NOT NULL;",
      "postgres",
    ).trim() !== "t"
  )
    throw Error(
      "Local Storage must be initialized for account erasure assertions",
    );
  const schema = docker([
    "exec",
    container,
    "pg_dump",
    "-U",
    "supabase_admin",
    "-d",
    "postgres",
    "--schema-only",
    "--no-owner",
  ]);
  const blocks = schema.split("\n--\n-- Name:");
  const isolated = [
    blocks[0],
    ...blocks.slice(1).filter((b) => !b.toLowerCase().includes("cron")),
  ].join("\n--\n-- Name:");
  sql(`CREATE DATABASE ${db};`, "postgres");
  sql(isolated);
  sql(`DROP SCHEMA quiz_private CASCADE;
DROP TABLE IF EXISTS public.player_notifications CASCADE;
DO $$ DECLARE f record; BEGIN FOR f IN SELECT p.oid::regprocedure signature FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND (p.prosrc LIKE '%quiz_private%' OR p.proname='apple_deletion_session') LOOP EXECUTE 'DROP FUNCTION IF EXISTS '||f.signature||' CASCADE'; END LOOP; END $$;`);
  for (const file of readdirSync("supabase/migrations").sort()) {
    if (file >= "20261027000100") continue;
    const content = readFileSync(`supabase/migrations/${file}`, "utf8")
      .replace(/^CREATE EXTENSION IF NOT EXISTS pg_cron;$/gm, "")
      .replace(/^SELECT cron\.schedule\(.*$/gm, "");
    sql(content);
  }
  sql(readFileSync("supabase/seed.sql", "utf8"));
  sql(legacyServerSeed());
  sql(readFileSync("supabase/tests/canonical_bank_before.sql", "utf8"));
  sql(
    readFileSync(
      "supabase/migrations/20261027000100_canonical_bank_v72.sql",
      "utf8",
    ),
  );
  const asyncSeed = buildOnlineSeedSql(
      buildOnlineContentRows(canonicalBankForExport(72), 72),
      72,
    ),
    liveSeed = liveContentSql(72);
  writeFileSync(resolve(output, "async-v72.private.sql"), asyncSeed, {
    mode: 0o600,
  });
  writeFileSync(resolve(output, "live-v72.private.sql"), liveSeed, {
    mode: 0o600,
  });
  sql(asyncSeed);
  sql(liveSeed);
  sql(asyncSeed); // immutable shared rows + replay safe
  const result = sql(readFileSync("supabase/tests/canonical_bank.sql", "utf8"));
  console.log(result);
  sql(
    readFileSync(
      "supabase/migrations/20261030000100_canonical_bank_v73.sql",
      "utf8",
    ),
  );
  const nextAsync = buildOnlineSeedSql(
    buildOnlineContentRows(canonicalBankForExport(73), 73),
    73,
  );
  const nextLive = liveContentSql(73);
  writeFileSync(resolve(output, "async-v73.private.sql"), nextAsync, {
    mode: 0o600,
  });
  writeFileSync(resolve(output, "live-v73.private.sql"), nextLive, {
    mode: 0o600,
  });
  sql(nextAsync);
  sql(nextLive);
  sql(nextAsync);
  // Exercise the same server acceptance contract for both canonical releases.
  const contract = readFileSync("supabase/tests/canonical_bank.sql", "utf8");
  console.log(sql(contract.replaceAll("'bank-v72'", "'bank-v73'")));
  console.log(
    sql(readFileSync("supabase/tests/canonical_bank_v73.sql", "utf8")),
  );
  console.log(sql(contract));
  const v73Before = sql(
    "SELECT md5(string_agg(to_jsonb(m)::text,',' ORDER BY m.id)) FROM quiz_private.online_bank_members m WHERE dataset='bank-v73';",
  );
  sql(
    readFileSync(
      "supabase/migrations/20261126074656_canonical_bank_v74.sql",
      "utf8",
    ),
  );
  const v74Async = buildOnlineSeedSql(buildOnlineContentRows());
  const v74Live = liveContentSql();
  writeFileSync(resolve(output, "async-v74.private.sql"), v74Async, {
    mode: 0o600,
  });
  writeFileSync(resolve(output, "live-v74.private.sql"), v74Live, {
    mode: 0o600,
  });
  sql(v74Async);
  sql(v74Live);
  sql(v74Async);
  if (
    sql(
      "SELECT md5(string_agg(to_jsonb(m)::text,',' ORDER BY m.id)) FROM quiz_private.online_bank_members m WHERE dataset='bank-v73';",
    ) !== v73Before
  )
    throw Error("v74 staging rewrote historical v73 membership");
  console.log(sql(contract.replaceAll("'bank-v72'", "'bank-v74'")));
  console.log(
    sql(readFileSync("supabase/tests/canonical_bank_v74.sql", "utf8")),
  );
  const scopeForward = readFileSync(
    "supabase/migrations/20261129190033_live_content_scope_localization.sql",
    "utf8",
  );
  const scopeRollback = readFileSync(
    "docs/localization-20261129/live-content-scope-rollback.sql",
    "utf8",
  );
  // One transaction on the isolated database; replay and rollback must both be safe.
  const scopeFixture = readFileSync(
    "supabase/tests/live_content_scope_localization.sql",
    "utf8",
  )
    .replace("-- LOCAL_APPLY_FORWARD", `${scopeForward}\n${scopeForward}`)
    .replace("-- LOCAL_APPLY_ROLLBACK", `${scopeRollback}\n${scopeRollback}`)
    .replace("-- LOCAL_DRIFT_FORWARD", scopeForward);
  console.log(sql(scopeFixture));
  const pushForward = readFileSync(
    "supabase/migrations/20261129211029_push_device_language_localization.sql",
    "utf8",
  );
  const pushRollback = readFileSync(
    "docs/localization-20261129/push-language-rollback.sql",
    "utf8",
  );
  const pushLanguageFixture = readFileSync(
    "supabase/tests/push_language_localization.sql",
    "utf8",
  )
    .replace("-- LOCAL_APPLY_FORWARD", `${pushForward}\n${pushForward}`)
    .replace("-- LOCAL_APPLY_ROLLBACK", `${pushRollback}\n${pushRollback}`)
    .replace("-- LOCAL_DRIFT_FORWARD", pushForward);
  console.log(sql(pushLanguageFixture));
  console.log(
    sql(readFileSync("supabase/tests/push_notifications.sql", "utf8")),
  );
  sql(pushForward);
  console.log(
    sql(readFileSync("supabase/tests/push_notifications.sql", "utf8")),
  );
  const azerbaijaniForward = readFileSync(
    "supabase/migrations/20261226172321_push_azerbaijani_language.sql",
    "utf8",
  );
  console.log(
    sql(
      readFileSync(
        "supabase/tests/push_azerbaijani_language.sql",
        "utf8",
      ).replace(
        "-- LOCAL_APPLY_FORWARD",
        `${azerbaijaniForward}\n${azerbaijaniForward}`,
      ),
    ),
  );
  const arabicForward = readFileSync(
    "supabase/migrations/20261227000100_push_arabic_language.sql",
    "utf8",
  );
  console.log(
    sql(
      readFileSync("supabase/tests/push_arabic_language.sql", "utf8").replace(
        "-- LOCAL_APPLY_FORWARD",
        `${azerbaijaniForward}\n${arabicForward}\n${arabicForward}`,
      ),
    ),
  );
  sql(pushRollback);
  for (const file of [
    "async_recent_questions.sql",
    "live_recent_questions.sql",
    "live_ten_seconds.sql",
    "live_erasure_guard.sql",
  ])
    console.log(sql(readFileSync(`supabase/tests/${file}`, "utf8")));
  sql(readFileSync("supabase/tests/timing_before.sql", "utf8"));
  sql(
    readFileSync(
      "supabase/migrations/20261101053234_twenty_second_questions.sql",
      "utf8",
    ),
  );
  console.log(
    sql(readFileSync("supabase/tests/twenty_second_questions.sql", "utf8")),
  );
  sql(
    readFileSync(
      "supabase/migrations/20261101131615_direct_challenge_timing_protocol.sql",
      "utf8",
    ),
  );
  console.log(
    sql(readFileSync("supabase/tests/direct_challenge_timing.sql", "utf8")),
  );
  sql(
    readFileSync(
      "supabase/migrations/20261027000200_google_auth_closed_candidate.sql",
      "utf8",
    ),
  );
  sql(
    readFileSync(
      "supabase/migrations/20261101054043_google_signup_test_allowlist.sql",
      "utf8",
    ),
  );
  console.log(
    sql(
      readFileSync("supabase/tests/google_signup_test_allowlist.sql", "utf8"),
    ),
  );
  // Only derived display levels may change; hash complete synthetic row data.
  const snapshotSql = `SELECT jsonb_build_object(
    'profiles',(SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM quiz_private.player_profiles p),
    'scores',(SELECT jsonb_agg(to_jsonb(s) ORDER BY match_id,player_id) FROM quiz_private.score_ledger s),
    'liveRewards',(SELECT jsonb_agg(to_jsonb(r) ORDER BY room_id,player_id) FROM quiz_private.live_rewards r),
    'matches',(SELECT jsonb_agg(to_jsonb(m) ORDER BY id) FROM quiz_private.matches m),
    'awards',(SELECT jsonb_agg(to_jsonb(a) ORDER BY player_id,badge_id) FROM quiz_private.achievement_awards a))::text;`;
  const levelRowsBefore = sql(snapshotSql);
  sql(
    readFileSync(
      "supabase/migrations/20261101065301_progressive_player_levels.sql",
      "utf8",
    ),
  );
  console.log(
    sql(readFileSync("supabase/tests/progressive_player_levels.sql", "utf8")),
  );
  if (sql(snapshotSql) !== levelRowsBefore)
    throw Error(
      "Display level migration changed existing synthetic player/game rows",
    );
  // Additive Apple deletion/safety changes must not rewrite historic game/XP rows.
  const safetyRowsBefore = sql(snapshotSql);
  for (const suffix of [
    "apple_deletion_revocation.sql",
    "player_safety_moderation.sql",
    "moderation_erasure_privacy.sql",
  ]) {
    const file = readdirSync("supabase/migrations").find((name) =>
      name.endsWith(suffix),
    );
    if (!file) throw Error(`Missing safety migration ${suffix}`);
    if (suffix === "moderation_erasure_privacy.sql")
      sql(readFileSync("supabase/tests/moderation_erasure_before.sql", "utf8"));
    sql(readFileSync(`supabase/migrations/${file}`, "utf8"));
    if (suffix === "moderation_erasure_privacy.sql")
      console.log(
        sql(
          readFileSync("supabase/tests/moderation_erasure_repair.sql", "utf8"),
        ),
      );
  }
  if (sql(snapshotSql) !== safetyRowsBefore)
    throw Error("Safety migration modified existing game/player rows");
  for (const file of [
    "apple_deletion.sql",
    "player_safety.sql",
    "google_signup_test_allowlist.sql",
  ]) {
    console.log(sql(readFileSync(`supabase/tests/${file}`, "utf8")));
  }
  // pg_dump --no-owner restores as supabase_admin. The production erasure
  // trigger is postgres-owned and its existing guards require that exact role.
  // Align only this throwaway harness; no hosted role/grant is changed.
  sql(`GRANT USAGE ON SCHEMA quiz_private,auth,storage TO postgres;
GRANT ALL ON ALL TABLES IN SCHEMA quiz_private,auth,storage TO postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA quiz_private,auth,storage TO postgres;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA quiz_private TO postgres;
ALTER FUNCTION quiz_private.erase_authorized_player() OWNER TO postgres;`);
  console.log(sql(readFileSync("supabase/tests/account_deletion.sql", "utf8")));
  console.log(
    sql(readFileSync("supabase/tests/moderation_erasure_privacy.sql", "utf8")),
  );
  // Opt-in independent live pace, after all legacy/scoring/erasure regressions.
  sql(scopeForward);
  const pacingSnapshot = readFileSync(
    "supabase/tests/live_independent_snapshot.sql",
    "utf8",
  );
  const beforePacing = sql(pacingSnapshot);
  sql(
    readFileSync(
      "supabase/migrations/20261201071350_live_independent_progress.sql",
      "utf8",
    ),
  );
  if (sql(pacingSnapshot) !== beforePacing)
    throw Error(
      "Independent pacing staging changed historical records/views/ACL/RLS",
    );
  console.log(
    sql(readFileSync("supabase/tests/live_independent_progress.sql", "utf8")),
  );
  console.log(
    sql(readFileSync("supabase/tests/twenty_second_questions.sql", "utf8")),
  );
  console.log(
    sql(readFileSync("supabase/tests/live_erasure_guard.sql", "utf8")),
  );
  const pacingRollback = readFileSync(
    "docs/localization-20261129/independent-live-rollback.sql",
    "utf8",
  );
  let refusedActive = false;
  try {
    sql(`BEGIN;
INSERT INTO quiz_private.live_rooms(code,host_id,request_id,dataset,pacing_version)
SELECT 'PACEYY',(value->>0)::uuid,gen_random_uuid(),'bank-v74',1 FROM quiz_private.v72_test_state WHERE key='actors';
${pacingRollback}`);
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !error.message.includes("Independent rooms must drain")
    )
      throw error;
    refusedActive = true;
  }
  if (!refusedActive || sql(pacingSnapshot) !== beforePacing)
    throw Error("Active-room rollback refusal changed records");
  sql(pacingRollback);
  if (sql(pacingSnapshot) !== beforePacing)
    throw Error("Independent pacing rollback changed records/views/ACL/RLS");
  console.log(
    "PASS independent staging/rollback preserve historical records, views and security; active rooms must drain",
  );
  writeFileSync(
    resolve(output, "acceptance.json"),
    JSON.stringify(
      {
        passed: true,
        database: db,
        container,
        hosted: false,
        accountDataExported: false,
        sources: [
          "v72/v73",
          "20-second timing",
          "progressive XP",
          "opt-in independent live pace, private reveal, legacy timing and rollback",
          "Apple deletion and closed hook",
          "safety RLS/contact guards/moderation",
          "account erasure regression",
        ],
        playerRowsUnchangedBySafetyMigration: true,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    `PASS isolated v72/v73 database ${db}; schema only, historical fixtures, both canonical releases, immutable keys and SQL acceptance. No remote contact.`,
  );
} catch (error) {
  writeFileSync(
    resolve(output, "local-error.private.log"),
    String(error instanceof Error ? error.message : error),
    { mode: 0o600 },
  );
  const diagnostic = String(error instanceof Error ? error.message : error)
    .split("\n")
    .filter((line) => /^(ERROR:|CONTEXT:)/.test(line))
    .map((line) =>
      line.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, "<fixture-id>").slice(0, 200),
    )
    .join("; ");
  console.error(
    `Local canonical acceptance failed; private SQL retained outside repository (${db}). ${diagnostic}`,
  );
  // Preserve the DB for diagnosis without logging question data or credentials.
  process.exitCode = 1;
}
