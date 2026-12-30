// Two synthetic accounts on one phone, driven through the exported app.
//   PLAYWRIGHT_MODULE=… DIST=dist pnpm exec tsx scripts/account-switch-smoke.mts
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { demoState } from "../store/surum-20261223/araclar/ornek-durum.mts";
import { STORAGE_KEY } from "../src/storage/schema";
import { OWNERS_KEY } from "../src/storage/owners";
import { setup, userA, userB } from "./fixtures/leaderboard-http.mjs";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE ??
    join(process.env.RUNNER_TEMP ?? "", "visual-node/node_modules/playwright"),
);
const dist = resolve(process.env.DIST ?? "dist"),
  output = resolve(process.env.OUTPUT ?? "artifacts/account-switch");
await mkdir(output, { recursive: true });
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url!, "http://x").pathname),
    target = resolve(dist, "." + path);
  if (target !== dist && !target.startsWith(dist + sep))
    return void res.writeHead(403).end();
  const file = extname(path) ? target : join(dist, "index.html");
  try {
    const content = await readFile(file);
    res
      .writeHead(200, {
        "Content-Type": mime[extname(file)] ?? "application/octet-stream",
      })
      .end(content);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const address = server.address();
assert(address && typeof address === "object");
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ headless: true });
const played = demoState(24, "Elif").value,
  rounds = JSON.parse(played).games.length as number,
  marker = (id: string) => `@anla-quiz-online/solo-sync/v1/${id}`;
const failures: string[] = [];
const check = (ok: unknown, text: string) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${text}`);
  if (!ok) failures.push(text);
};
async function phone(entries: Record<string, string>) {
  const context = await browser.newContext({
      locale: "tr-TR",
      viewport: { width: 414, height: 896 },
      reducedMotion: "reduce",
    }),
    fixture = setup();
  context.setDefaultTimeout(20_000);
  await fixture.install(context);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e: Error) => errors.push(e.message));
  await page.goto(origin, { waitUntil: "networkidle" });
  await page.evaluate((values: Record<string, string>) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, entries);
  await page.reload({ waitUntil: "networkidle" });
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  /** Text of every screen that shows progress. */
  const screens = async (label: string) => {
    const seen: Record<string, string> = {};
    for (const path of [
      "/",
      "/journey",
      "/profile",
      "/achievements",
      "/ranking?section=personal",
    ]) {
      await page.goto(origin + path, { waitUntil: "networkidle" });
      await page.getByTestId("studio-intro").waitFor({ state: "hidden" });
      await page.waitForTimeout(700);
      seen[path] = (await page.locator("body").innerText()).replace(
        /\s+/g,
        " ",
      );
      await page.screenshot({
        path: join(output, `${label}${path.replace(/\W+/g, "-")}.png`),
      });
    }
    return seen;
  };
  const login = async (email: string) => {
    await page.goto(origin + "/online", { waitUntil: "networkidle" });
    await page.getByLabel("E-posta", { exact: true }).fill(email);
    await page.getByLabel("Şifre", { exact: true }).fill("Synthetic_42_Test!");
    await button("Giriş yap").click();
    await button("Kullanıcı adım ve gizlilik").waitFor();
    await page.waitForTimeout(800);
  };
  const logout = async () => {
    await page.goto(origin + "/online", { waitUntil: "networkidle" });
    await button("Çıkış yap").click();
    await page.getByLabel("E-posta", { exact: true }).waitFor();
  };
  const play = async () => {
    await page.goto(origin, { waitUntil: "networkidle" });
    await page
      .getByRole("button", { name: /^Toplam \d+ doğru cevap ver/ })
      .click();
    for (let i = 1; i <= 10; i++) {
      await page.getByText(`Soru ${i} / 10`, { exact: true }).waitFor();
      await page.getByRole("button", { name: /^A\. / }).first().click();
    }
    await page.waitForURL(/results/);
    await page.waitForTimeout(800);
  };
  const store = () =>
    page.evaluate(() => ({ ...localStorage })) as Promise<
      Record<string, string>
    >;
  return { page, fixture, errors, button, screens, login, logout, play, store };
}
const A = "player-a@example.invalid",
  B = "player-b@example.invalid";
/** Compare what a screen says, apart from the account's own name. */
const same = (a: string, b: string) =>
  a.replace(/Ayşe|Barış|@?\w+_34/g, "") ===
  b.replace(/Ayşe|Barış|@?\w+_34/g, "");
try {
  console.log("\n1. Existing player signs out, another account signs in");
  {
    const p = await phone({ [STORAGE_KEY]: played });
    await p.login(A);
    const a = await p.screens("1-a");
    check(
      new Set(p.fixture.state.syncedBy?.[userA]).size >= rounds,
      "first account's rounds are reported for the first account",
    );
    await p.logout();
    const out = await p.screens("1-signed-out");
    check(
      out["/journey"]!.includes("24"),
      "signing out keeps the progress on the phone",
    );
    await p.login(B);
    const b = await p.screens("1-b");
    for (const path of Object.keys(a))
      check(!same(a[path]!, b[path]!), `${path}: second account differs`);
    check(
      /Bölüm 24/.test(a["/journey"]!) && !/Bölüm 24/.test(b["/journey"]!),
      "B does not stand on A's stage",
    );
    check(!p.fixture.state.syncedBy?.[userB], "no old round is sent for B");
    await p.play();
    const sentB = p.fixture.state.syncedBy?.[userB] ?? [];
    check(sentB.length >= 1 && sentB.length <= 2, "only B's new round is sent");
    await p.page.reload({ waitUntil: "networkidle" });
    const b2 = await p.screens("1-b-played");
    check(!same(b2["/profile"]!, b["/profile"]!), "B's round counts for B");
    const sentA = p.fixture.state.syncedBy?.[userA]?.length;
    await p.logout();
    await p.login(A);
    const back = await p.screens("1-a-back");
    for (const path of ["/journey", "/profile", "/achievements"])
      check(same(a[path]!, back[path]!), `${path}: A is exactly as before`);
    check(
      p.fixture.state.syncedBy?.[userA]?.length === sentA,
      "B's round is not reported for A",
    );
    check((await p.store())[STORAGE_KEY] === played, "A's record is untouched");
    check(!p.errors.length, `no page errors ${p.errors.join(" | ")}`);
  }
  console.log("\n2. Phone where the mix-up already happened");
  {
    const p = await phone({
      [STORAGE_KEY]: played,
      [marker(userA)]: "[]",
      [marker(userB)]: "[]",
    });
    await p.login(B);
    const dialog = p.page.getByRole("dialog", {
      name: "Bu ilerleme senin mi?",
    });
    await dialog.waitFor();
    check(
      (await dialog.innerText()).includes(`${rounds} oyunluk`),
      "the question names the size of the old progress",
    );
    await p.page.screenshot({ path: join(output, "2-question.png") });
    check(!p.fixture.state.syncedBy?.[userB], "nothing is sent while asking");
    await p.button("Hayır, baştan başla").click();
    await dialog.waitFor({ state: "hidden" });
    await p.page.reload({ waitUntil: "networkidle" });
    await p.page.waitForTimeout(800);
    check(!(await dialog.isVisible()), "the answer is remembered");
    await p.play();
    await p.logout();
    await p.login(A);
    await dialog.waitFor();
    check(
      (await dialog.innerText()).includes(`${rounds} oyunluk`),
      "the owner is asked about the old progress, not B's new round",
    );
    await p.button("Evet, bu hesabın").click();
    await dialog.waitFor({ state: "hidden" });
    const a = await p.screens("2-a");
    check(a["/journey"]!.includes("24"), "the owner gets everything back");
    const owners = JSON.parse((await p.store())[OWNERS_KEY]!);
    check(owners.first === userA && owners.active === userA, "owner recorded");
    check(!p.errors.length, `no page errors ${p.errors.join(" | ")}`);
  }
  console.log("\n3. New phone: guest plays, then creates an account");
  {
    const p = await phone({});
    await p.play();
    await p.login(B);
    await p.page.waitForTimeout(500);
    check(
      (p.fixture.state.syncedBy?.[userB] ?? []).length >= 1,
      "the guest's rounds follow into the first account without a question",
    );
    check(!p.errors.length, `no page errors ${p.errors.join(" | ")}`);
  }
} finally {
  await browser.close();
  server.close();
}
console.log(failures.length ? `\n${failures.length} FAILED` : "\nALL PASSED");
process.exitCode = failures.length ? 1 : 0;
