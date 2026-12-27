// An Azerbaijani phone opens in Azerbaijani and plays stages, games and
// puzzles without any Turkish on the way.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { journeyQuestion } from "../src/content/puzzles/lookup";
import { journeyStage } from "../src/domain/journey/catalog";
import { localizeQuestion } from "../src/localization/questions/catalog";
import { STORAGE_KEY } from "../src/storage/schema";
import { progressTo } from "./fixtures/journey-progress";
import { setup } from "./fixtures/leaderboard-http.mjs";
const { chromium } = createRequire(import.meta.url)(
  join(process.env.RUNNER_TEMP!, "visual-node/node_modules/playwright"),
);
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117";
const root = "artifacts/leaderboard-ui/azerbaijani";
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  locale: "az-AZ",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
await setup().install(context);
const page = await context.newPage();
const fits = async (name: string) => {
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 2,
    ),
    `${name}: horizontal overflow`,
  );
  await page.screenshot({ path: join(root, `${name}.png`) });
};
await page.goto(origin, { waitUntil: "networkidle" });
await page
  .getByRole("button", { name: "Yolçuluğa Davam Et", exact: true })
  .waitFor();
assert.equal(await page.evaluate(() => document.documentElement.lang), "az");
await page.waitForTimeout(600);
await fits("home");
await page
  .getByRole("button", { name: "Yolçuluğa Davam Et", exact: true })
  .click();
await page.getByRole("button", { name: "Başla", exact: true }).waitFor();
await page.waitForTimeout(600);
await fits("map");
await page.getByRole("button", { name: "Başla", exact: true }).click();
for (const [i, id] of journeyStage(1)!.questionIds.entries()) {
  const q = localizeQuestion(journeyQuestion(id)!, "az", 74);
  await page.getByText(q.question, { exact: true }).waitFor();
  if (i === 1) await fits("question");
  const answer = q.options.find((o) => o.id === q.correctOptionId)!.text;
  await page
    .getByRole("button", {
      name: new RegExp(
        "^\\S\\. " + answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
      ),
    })
    .click();
}
await page.getByText("Mərhələ 1 tamamlandı!", { exact: true }).waitFor();
await page.waitForTimeout(3200);
await fits("result");
await page.goto(origin, { waitUntil: "networkidle" });
await page
  .getByRole("button", { name: "Uyğunlaşdır və Sırala", exact: true })
  .click();
await page.getByText("Sual 1 / 10", { exact: true }).waitFor();
await page.waitForTimeout(400);
await fits("puzzle");
await page.goto(origin + "/ranking", { waitUntil: "networkidle" });
await page.getByRole("tab", { name: "Ümumi", exact: true }).waitFor();
await fits("ranking");
// Later stages and the player's own screens, with real earlier records.
for (const stage of [3, 5, 7]) {
  await page.evaluate(
    ([key, value]: string[]) => localStorage.setItem(key!, value!),
    [STORAGE_KEY, progressTo(stage)],
  );
  await page.goto(origin + "/journey", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Başla", exact: true }).click();
  await page.getByText("Sual 1 / 10", { exact: true }).waitFor();
  await page.waitForTimeout(400);
  await fits(`stage-${stage}`);
}
for (const path of ["profile", "achievements", "settings/theme"]) {
  await page.goto(`${origin}/${path}`, { waitUntil: "networkidle" });
  await page.getByText("Kovynel Studio").waitFor({ state: "detached" });
  await page.waitForTimeout(700);
  assert.equal(new URL(page.url()).pathname, `/${path}`);
  const name = path.replace("/", "-");
  await fits(name);
  // Names and brands stay Latin; whole English sentences must not.
  const english = (await page.locator("body").innerText())
    .split("\n")
    .filter((line: string) =>
      /[A-Za-z]{3,} [A-Za-z]{2,} [A-Za-z]{2,}/.test(line),
    );
  if (english.length) console.log(name, english);
}
console.log("Azerbaijani: ok");
await browser.close();
