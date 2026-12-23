// Preview build only (EXPO_PUBLIC_ARABIC=preview): an Arabic phone opens in
// Arabic, right to left, and the first stages play in Arabic.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { questionById } from "../src/content/questions";
import { journeyStage } from "../src/domain/journey/catalog";
import { localizeQuestion } from "../src/localization/questions/catalog";
import { setup } from "./fixtures/leaderboard-http.mjs";
const { chromium } = createRequire(import.meta.url)(
  join(process.env.RUNNER_TEMP!, "visual-node/node_modules/playwright"),
);
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117";
const root = "artifacts/leaderboard-ui/arabic";
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  locale: "ar-SA",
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
await page.getByRole("button", { name: "تابع رحلتك", exact: true }).waitFor();
assert.equal(await page.evaluate(() => document.documentElement.dir), "rtl");
await page.waitForTimeout(600);
await fits("home");
await page.getByRole("button", { name: "تابع رحلتك", exact: true }).click();
await page.getByRole("button", { name: "ابدأ", exact: true }).waitFor();
await page.waitForTimeout(600);
await fits("map");
await page.getByRole("button", { name: "ابدأ", exact: true }).click();
for (const [i, id] of journeyStage(1)!.questionIds.entries()) {
  const q = localizeQuestion(questionById.get(id)!, "ar", 74);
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
await page.getByText("اكتملت المرحلة 1!", { exact: true }).waitFor();
await page.waitForTimeout(3200);
await fits("result");
await page.goto(origin, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "صِل ورتّب", exact: true }).click();
await page.getByText("السؤال 1 / 10", { exact: true }).waitFor();
await page.waitForTimeout(400);
await fits("puzzle");
await page.goto(origin + "/ranking", { waitUntil: "networkidle" });
await page.getByRole("tab", { name: "العام", exact: true }).waitFor();
await fits("ranking");
console.log("Arabic preview: ok");
await browser.close();
