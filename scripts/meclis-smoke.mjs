// Bilgi Meclisi end to end: several real browsers against the real SQL rules
// on a LOCAL database (MECLIS_PG). Synthetic people only.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { setup, userA } from "./fixtures/leaderboard-http.mjs";
const require = createRequire(import.meta.url),
  modules = join(process.env.RUNNER_TEMP, "visual-node/node_modules"),
  { chromium } = require(join(modules, "playwright")),
  { Pool } = require(join(modules, "pg"));
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117",
  root = "artifacts/meclis-ui";
const connection = new URL(
  process.env.MECLIS_PG ?? "postgres://postgres@127.0.0.1:5499/q",
);
assert(
  ["127.0.0.1", "localhost"].includes(connection.hostname),
  "local database only",
);
await mkdir(root, { recursive: true });
const pool = new Pool({ connectionString: connection.href, max: 20 });
await pool.query("UPDATE quiz_private.meclis_config SET enabled=true");
await pool.query(
  "INSERT INTO auth.users(id,email_confirmed_at,is_anonymous) VALUES($1,now(),false) ON CONFLICT DO NOTHING",
  [userA],
);
await pool.query(
  "INSERT INTO quiz_private.player_profiles(id,display_name,username,access_enabled) VALUES($1,'Ayşe','ayse_34',true) ON CONFLICT DO NOTHING",
  [userA],
);
/** The way PostgREST calls it: the caller's role and claims, one transaction. */
async function rpc(actor, address, args) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    await db.query(
      "SELECT set_config('request.jwt.claims',$1,true),set_config('request.jwt.claim.sub',$2,true),set_config('request.headers',$3,true)",
      [
        JSON.stringify(
          actor ? { sub: actor, role: "authenticated" } : { role: "anon" },
        ),
        actor ?? "",
        JSON.stringify({ "cf-connecting-ip": address }),
      ],
    );
    await db.query(`SET LOCAL ROLE ${actor ? "authenticated" : "anon"}`);
    const { rows } = await db.query(
      "SELECT public.meclis_command($1,$2) AS value",
      [args.operation, JSON.stringify(args.body ?? {})],
    );
    await db.query("COMMIT");
    return rows[0].value;
  } catch (e) {
    await db.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    db.release();
  }
}
const browser = await chromium.launch({
  headless: true,
  ...(process.env.SETTINGS_BROWSER_CHANNEL
    ? { channel: process.env.SETTINGS_BROWSER_CHANNEL }
    : {}),
});
const errors = [];
let guests = 0;
async function device(name, width, height, options = {}) {
  const context = await browser.newContext({
    locale: options.locale ?? "tr-TR",
    viewport: { width, height },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const fixture = setup();
  await fixture.install(context);
  const net = { down: false },
    address = `203.0.113.${++guests}`;
  await context.route("**/rest/v1/rpc/meclis_command", async (route) => {
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
    };
    if (net.down) return route.abort("internetdisconnected");
    if (route.request().method() === "OPTIONS")
      return route.fulfill({ status: 200, headers });
    const signedIn = /fixture-only/.test(
      (await route.request().headerValue("authorization")) ?? "",
    );
    try {
      const value = await rpc(
        signedIn ? userA : null,
        address,
        route.request().postDataJSON(),
      );
      await route.fulfill({ status: 200, headers, json: value });
    } catch (e) {
      errors.push(`${name} SQL: ${e.message}`);
      await route
        .fulfill({ status: 500, headers, json: { message: "x" } })
        .catch(() => {});
    }
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load|WebSocket|ERR_/.test(m.text()))
      errors.push(`${name} console: ${m.text().slice(0, 200)}`);
  });
  page.setDefaultTimeout(25_000);
  return { name, page, net, context };
}
const button = (d, name) => d.page.getByRole("button", { name, exact: true });
async function shot(d, name) {
  await d.page.evaluate(() => document.fonts.ready);
  await d.page.waitForTimeout(250);
  const v = await d.page.evaluate(() => [
    innerWidth,
    document.documentElement.scrollWidth,
  ]);
  assert(v[1] <= v[0] + 2, `${name} overflows`);
  await d.page.screenshot({ path: join(root, `${name}.png`) });
}
async function login(d) {
  await d.page.goto(origin + "/meclis", { waitUntil: "networkidle" });
  await d.page.getByRole("heading", { name: "Bilgi Meclisi" }).waitFor();
  await shot(d, `${d.name}-entry`);
  await d.page.getByRole("button", { name: /^Kendi Sorularım/ }).click();
  await d.page
    .getByLabel("E-posta", { exact: true })
    .fill("player-a@example.invalid");
  await d.page.getByLabel("Şifre", { exact: true }).fill("Synthetic_42_Test!");
  await button(d, "Giriş yap").click();
  // Signing in leads back here by itself.
  await d.page.waitForURL("**/meclis");
}
const roomNow = async () =>
  (
    await pool.query(
      "SELECT * FROM quiz_private.meclis_rooms ORDER BY created_at DESC LIMIT 1",
    )
  ).rows[0];
const correct = async () => {
  const room = await roomNow();
  return room.manifest[room.position - 1].c;
};
const visible = (d, id) => d.page.getByTestId(id).waitFor();
async function join_(d, code, name, team) {
  await d.page.goto(`${origin}/meclis?code=${code}`);
  const field = d.page.getByLabel(/^(Takma adın|Your nickname)$/);
  await field.waitFor();
  await field.fill(name);
  if (team) await d.page.getByRole("radio", { name: team }).click();
  await shot(d, `${d.name}-join`);
  await d.page
    .getByRole("button", { name: /^(Yarışmaya Gir|Enter the Game)$/ })
    .click();
}
try {
  const tv = await device("tv", 1280, 800);
  await login(tv);
  // A quiz of one's own: refused while unfinished, then saved.
  await tv.page.getByRole("button", { name: /^Kendi Sorularım/ }).click();
  await tv.page.getByText("Henüz yarışma yazmadın").waitFor();
  await button(tv, "Yeni Yarışma").click();
  await button(tv, "Kaydet").click();
  await tv.page.getByText("Yarışmaya bir ad ver.").waitFor();
  await tv.page
    .getByLabel("Yarışmanın adı", { exact: true })
    .fill("Bizim Aile");
  const write = async (n, q, options, right) => {
    await tv.page.getByLabel(`${n}. soru: Soruyu yaz`).fill(q);
    for (const [i, text] of options.entries())
      await tv.page
        .getByLabel(new RegExp(`^${n}: ${"ABCD"[i]} şıkkı`))
        .fill(text);
    await tv.page
      .getByRole("radio", { name: `${n}: ${"ABCD"[right]} doğru cevap` })
      .click();
  };
  await write(
    1,
    "Dedemiz hangi şehirde doğdu?",
    ["Konya", "Bursa", "İzmir", "Sivas"],
    1,
  );
  await button(tv, "Soru Ekle").click();
  await write(
    2,
    "Bayramda ilk kimi ziyaret ederiz?",
    ["Büyükannemizi", "Komşumuzu"],
    0,
  );
  await shot(tv, "tv-own-editor");
  await button(tv, "Kaydet").click();
  await tv.page.getByText("Bizim Aile", { exact: true }).waitFor();
  await shot(tv, "tv-own-list");
  await button(tv, "Oynat").click();
  await tv.page.getByRole("radio", { name: "Takımlar: 2" }).click();
  await shot(tv, "tv-setup");
  await button(tv, "Meclisi Aç").click();
  const code = (
    await roomNow().then(async () => {
      await tv.page.getByText("Oyuncular bekleniyor…").waitFor();
      return roomNow();
    })
  ).code;
  const a = await device("phone-a", 390, 844),
    b = await device("phone-b", 320, 568),
    c = await device("phone-c", 430, 932, { locale: "en-US" });
  await join_(a, code, "Zeynep", "Kızlar");
  await join_(b, code, "Ömer", "Erkekler");
  await join_(c, code, "Zeynep");
  await c.page.getByText(/taken/i).waitFor();
  await c.page.getByLabel("Your nickname", { exact: true }).fill("Bilal");
  await c.page.getByRole("button", { name: "Enter the Game" }).click();
  await a.page.getByText("İçeridesin!").waitFor();
  await tv.page.getByText("3 oyuncu").waitFor();
  await shot(tv, "tv-lobby");
  await shot(a, "phone-a-lobby");
  await shot(b, "phone-b-lobby");
  await button(tv, "Başlat").click();
  await tv.page.getByText("Hazır ol!").waitFor();
  await shot(tv, "tv-ready");
  await shot(a, "phone-a-ready");
  await visible(a, "meclis-choices");
  await visible(b, "meclis-choices");
  await visible(c, "meclis-choices");
  await shot(tv, "tv-answer");
  await shot(a, "phone-a-pad");
  await shot(b, "phone-b-pad");
  const choices = (d) =>
    d.page.getByTestId("meclis-choices").getByRole("button");
  const pad = (d, i) => choices(d).nth(i);
  // Beside a shared screen every phone still carries the question in words.
  for (const d of [a, b])
    await d.page.getByText("Dedemiz hangi şehirde doğdu?").waitFor();
  await a.page.getByText("Bursa", { exact: true }).waitFor();
  assert.equal(await choices(tv).count(), 0, "the shared screen is no player");
  const right = await correct();
  await pad(a, right).click();
  await a.page.getByText("Cevabın alındı!").waitFor();
  await shot(a, "phone-a-sent");
  // A phone that loses the network keeps trying and still gets its answer in.
  b.net.down = true;
  await pad(b, (right + 1) % 4).click();
  await b.page.getByText("Cevabın alındı!").waitFor();
  await b.page.waitForTimeout(1200);
  b.net.down = false;
  await tv.page.getByTestId("meclis-answered").getByText("2/3").waitFor();
  await pad(c, right).click();
  await visible(tv, "meclis-spread");
  await visible(a, "meclis-verdict");
  await shot(tv, "tv-reveal");
  await shot(a, "phone-a-right");
  await visible(b, "meclis-verdict");
  await shot(b, "phone-b-wrong");
  await visible(tv, "meclis-board");
  await shot(tv, "tv-board");
  await visible(a, "meclis-board");
  await shot(a, "phone-a-board");
  // Reloading in the middle brings the same player back.
  await c.page.goto(origin + "/meclis");
  await c.page.getByRole("button", { name: /^Back to the Game$/i }).click();
  for (const d of [a, b, c]) await visible(d, "meclis-choices");
  assert.equal(
    await a.page.getByTestId("meclis-choices").getByRole("button").count(),
    2,
    "two options, two buttons",
  );
  const second = await correct();
  await pad(a, second).click();
  await pad(c, second).click();
  await button(tv, "Süreyi Bitir").click();
  await visible(a, "meclis-verdict");
  await a.page.getByText(/^Üst üste 2 doğru/).waitFor();
  await shot(a, "phone-a-streak");
  await b.page.getByText("Süre doldu").waitFor();
  await shot(b, "phone-b-missed");
  await visible(tv, "meclis-podium");
  await tv.page.waitForTimeout(2200);
  await shot(tv, "tv-podium");
  await visible(a, "meclis-podium");
  await a.page.waitForTimeout(2200);
  await shot(a, "phone-a-podium");
  // Another round with the same people, now with a ready topic on each phone.
  await button(tv, "Tekrar Oyna").click();
  await tv.page.getByRole("radio", { name: "Ramazan" }).click();
  await tv.page.getByRole("radio", { name: "Soru sayısı: 5" }).click();
  await tv.page.getByRole("radio", { name: /^Her telefonda/ }).click();
  await tv.page.getByLabel("Takma adın", { exact: true }).fill("Evin Beyi");
  await button(tv, "Tekrar Oyna").click();
  await a.page.getByText("İçeridesin!").waitFor();
  assert.equal((await roomNow()).code, code, "the code stays");
  // Removing somebody: that phone is told, and may not come back.
  await tv.page
    .getByRole("button", { name: "Ömer adlı oyuncuyu çıkar" })
    .click();
  await button(tv, "Çıkar").click();
  await b.page.getByText("Bu odadan çıkarıldın.").waitFor();
  await shot(b, "phone-b-removed");
  await button(tv, "Başlat").click();
  await choices(c).first().waitFor();
  await shot(c, "phone-c-question");
  await choices(a)
    .nth(await correct())
    .click();
  await shot(a, "phone-a-each-sent");
  // The former screen plays now, with answers that take a tap.
  await choices(tv)
    .nth(await correct())
    .click();
  await tv.page.getByText("Cevabın alındı!").waitFor();
  await choices(c)
    .nth(await correct())
    .click();
  await visible(c, "meclis-verdict");
  await shot(c, "phone-c-right");
  // Closing ends it for everybody.
  await button(tv, "Çık").click();
  await button(tv, "Meclisi Kapat").last().click();
  await a.page.getByText("Bu meclis kapandı", { exact: false }).waitFor();
  await tv.page.getByRole("heading", { name: "Bilgi Meclisi" }).waitFor();
  // No account needed: this phone hosts and plays, each screen on its own.
  const solo = await device("host-phone", 390, 844);
  await solo.page.goto(origin + "/meclis", { waitUntil: "networkidle" });
  await solo.page
    .getByText("Kurmak ve katılmak için hesap gerekmez.")
    .waitFor();
  await shot(solo, "host-phone-entry");
  await solo.page.getByRole("button", { name: /^Meclis Kur/ }).click();
  // A phone starts with its owner in the game.
  assert(
    await solo.page.getByRole("radio", { name: /^Her telefonda/ }).isChecked(),
  );
  await shot(solo, "host-phone-setup");
  await solo.page.getByLabel("Takma adın", { exact: true }).fill("Ayşe");
  await solo.page.getByRole("radio", { name: "Soru sayısı: 5" }).click();
  await button(solo, "Meclisi Aç").click();
  await solo.page.getByText("1 oyuncu").waitFor();
  await shot(solo, "host-phone-lobby");
  await button(solo, "Başlat").click();
  await choices(solo).first().waitFor();
  await shot(solo, "host-phone-question");
  await choices(solo)
    .nth(await correct())
    .click();
  await visible(solo, "meclis-verdict");
  await shot(solo, "host-phone-right");
  assert.equal((await roomNow()).host_id, null, "a guest hosts");
  // Still the host after the app was closed.
  await solo.page.goto(origin + "/meclis");
  await solo.page.getByRole("button", { name: /^Oyuna Dön$/i }).click();
  await button(solo, "Çık").click();
  await button(solo, "Meclisi Kapat").last().click();
  await solo.page.getByRole("heading", { name: "Bilgi Meclisi" }).waitFor();
  assert.equal((await roomNow()).phase, "closed");
  assert.deepEqual(errors, []);
  console.log("meclis smoke: ok");
} catch (e) {
  for (const [i, context] of browser.contexts().entries())
    for (const page of context.pages())
      await page
        .screenshot({ path: join(root, `failure-${i}.png`) })
        .catch(() => {});
  console.error(errors);
  throw e;
} finally {
  await browser.close();
  await pool.end();
}
