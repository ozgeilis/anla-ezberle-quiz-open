// Local export and synthetic progress only: plays one stage of every activity
// through the real UI, then the last chance after a narrow miss.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { journeyQuestion } from "../src/content/puzzles/lookup";
import {
  letterPuzzle,
  matchPairs,
  orderItems,
  questionActivity,
  stageActivity,
} from "../src/domain/journey/activities";
import { withEasyQuestions } from "../src/content/easy";
import { playBank } from "../src/content/play";
import { freshJourneyQuestions } from "../src/domain/journey/fresh";
import { journeyStage } from "../src/domain/journey/catalog";
import { rescueQuestion } from "../src/domain/journey/rescue";
import { localizeQuestion } from "../src/localization/questions/catalog";
import { STORAGE_KEY } from "../src/storage/schema";
import { progressTo } from "./fixtures/journey-progress";
import { setup } from "./fixtures/leaderboard-http.mjs";
const { chromium } = createRequire(import.meta.url)(
  join(process.env.RUNNER_TEMP!, "visual-node/node_modules/playwright"),
);
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117";
const root = "artifacts/leaderboard-ui/activities";
await mkdir(root, { recursive: true });
const browser = await chromium.launch({
  ...(process.env.SETTINGS_BROWSER_CHANNEL
    ? { channel: process.env.SETTINGS_BROWSER_CHANNEL }
    : {}),
});
for (const [stage, misses] of [
  [3, 0],
  [5, 0],
  [7, 5],
  [9, 0],
  [10, 0],
] as const) {
  const saved = progressTo(stage);
  const context = await browser.newContext({
    locale: "tr-TR",
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  await setup().install(context);
  await context.addInitScript(
    ([key, value]: string[]) => {
      if (!localStorage.getItem(key!)) localStorage.setItem(key!, value!);
    },
    [STORAGE_KEY, saved],
  );
  const page = await context.newPage(),
    errors: string[] = [];
  page.on("pageerror", (e: Error) => errors.push(e.message));
  await page.goto(origin + "/journey", { waitUntil: "networkidle" });
  await page.getByText(`Bölüm ${stage}`, { exact: true }).waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(root, `map-${stage}.png`) });
  await page.getByRole("button", { name: "Başla", exact: true }).click();
  const reply = async (id: string, kind: string, right: boolean) => {
    const q = localizeQuestion(journeyQuestion(id)!, "tr", 74);
    const view = {
      id,
      options: q.options.map((o) => o.text),
      correct: q.options.findIndex((o) => o.id === q.correctOptionId),
      explanation: q.explanation,
    };
    await page.getByText(q.question, { exact: true }).waitFor();
    if (kind === "word") {
      const { answer, tiles } = letterPuzzle(view, "tr");
      const box = page.getByTestId("activity-word");
      const letters = right ? answer.slice(1) : [...answer.slice(1)].reverse();
      const palindrome =
        !right && letters.join("") === answer.slice(1).join("");
      for (let attempt = 0; attempt < (right ? 1 : 3); attempt++) {
        const free = tiles.map((l, i) => [l, i] as const);
        const want = palindrome
          ? [...letters.slice(0, -1), tiles.find((l) => l !== letters.at(-1))!]
          : letters;
        for (const letter of want) {
          const at = free.findIndex(([l]) => l === letter);
          const [, index] = free.splice(at, 1)[0]!;
          await box
            .getByRole("button", { name: /harfi$/ })
            .nth(index)
            .click();
        }
        if (!right && attempt < 2) {
          await page.waitForTimeout(550);
          assert.match(
            await box.getByTestId("activity-tries").innerText(),
            attempt ? /Son denemen!/ : /1 hata hakkın kaldı/,
          );
          await page.screenshot({
            path: join(root, `tries-${attempt + 1}.png`),
          });
        }
      }
    } else if (kind === "order") {
      for (const item of orderItems(view))
        await page.getByRole("button", { name: item, exact: true }).click();
    } else if (kind === "match") {
      const box = page.getByTestId("activity-match");
      for (const [n, [a, b]] of matchPairs(view).entries()) {
        if (n === 2) await page.screenshot({ path: join(root, "match.png") });
        await box.getByRole("button", { name: a, exact: true }).first().click();
        await box.getByRole("button", { name: b, exact: true }).last().click();
      }
    } else if (kind === "truefalse") {
      // The app shuffles options; read the statement that is actually shown.
      const shown = await page.getByTestId("activity-truefalse").innerText();
      const truth = shown.split("\n")[0]!.trim() === view.options[view.correct];
      await page
        .getByRole("button", {
          name: truth === right ? "Doğru" : "Yanlış",
          exact: true,
        })
        .click();
    } else {
      const text = view.options[right ? view.correct : (view.correct + 1) % 4]!;
      await page
        .getByRole("button", {
          name: new RegExp(
            "^[ABCD]\\. " + text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
          ),
        })
        .click();
    }
  };
  const planned = freshJourneyQuestions(
    journeyStage(stage)!,
    withEasyQuestions(playBank("prototype")),
    JSON.parse(saved).games,
  );
  for (const [i, { id }] of planned.entries()) {
    const q = localizeQuestion(journeyQuestion(id)!, "tr", 74);
    const kind = questionActivity(stageActivity(stage), i, {
      id,
      options: q.options.map((o) => o.text),
      correct: q.options.findIndex((o) => o.id === q.correctOptionId),
      explanation: q.explanation,
    });
    await page
      .getByText(`Soru ${i + 1} / 10`, { exact: true })
      .waitFor({ timeout: 60_000 });
    await page.getByText(q.question, { exact: true }).waitFor();
    if (kind === "order" && i === 1)
      await page.screenshot({ path: join(root, "order.png") });
    if (i === 1)
      await page.screenshot({ path: join(root, `play-${stage}.png`) });
    await reply(id, kind, i >= misses);
    if (i === 1)
      await page.screenshot({ path: join(root, `answered-${stage}.png`) });
  }
  await page.getByTestId("journey-result").waitFor();
  if (misses) {
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(root, "last-chance-offer.png") });
    const storedGames = async () =>
      JSON.parse(
        await page.evaluate(
          (k: string) => localStorage.getItem(k)!,
          STORAGE_KEY,
        ),
      ).games;
    const stored = async () => (await storedGames()).at(-1);
    const game = await stored();
    const asked = rescueQuestion(game, await storedGames(), "prototype")!;
    await page.getByRole("button", { name: "Son Hakkını Kullan" }).click();
    await page.getByTestId("last-chance").waitFor();
    await page.screenshot({ path: join(root, "last-chance.png") });
    const kind = (await page.getByTestId("activity-word").count())
      ? "word"
      : (await page.getByTestId("activity-truefalse").count())
        ? "truefalse"
        : "quiz";
    assert.equal(kind, stageActivity(stage), "last chance keeps the activity");
    await reply(asked.id, kind, true);
    await page.getByText("Bölümü geçtin!", { exact: true }).waitFor();
    await page.screenshot({ path: join(root, "last-chance-won.png") });
    await page.getByRole("button", { name: "Devam Et", exact: true }).click();
    await page
      .getByRole("button", { name: "Sonraki Bölüm", exact: true })
      .waitFor();
    assert.equal(await page.getByTestId("last-chance-card").count(), 0);
    assert.equal((await stored()).rescue.optionId, asked.correctOptionId);
  } else
    await page
      .getByRole("button", { name: "Sonraki Bölüm", exact: true })
      .waitFor();
  assert.deepEqual(errors, []);
  console.log(`stage ${stage} ${stageActivity(stage)}: ok`);
  await context.close();
}
// Every home game opens a round of its own with no subject to choose.
const context = await browser.newContext({
  locale: "tr-TR",
  viewport: { width: 390, height: 844 },
});
await setup().install(context);
const page = await context.newPage();
for (const name of [
  "Harf Bulmacası",
  "Boşluk Doldurma",
  "Doğru / Yanlış",
  "Eşleştir ve Sırala",
]) {
  await page.goto(origin, { waitUntil: "networkidle" });
  await page.getByRole("button", { name, exact: true }).click();
  await page.getByText(name, { exact: true }).last().waitFor();
  await page.getByText("Soru 1 / 10", { exact: true }).waitFor();
}
assert.equal(await page.getByText("Kategoriler", { exact: true }).count(), 0);
console.log("home games: ok");
await context.close();
{
  const context = await browser.newContext({ locale: "tr-TR" });
  await setup().install(context);
  const page = await context.newPage();
  await page.goto(origin, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /rozet/i }).first().click();
  await page.waitForURL(origin + "/achievements");
  console.log("badge card: ok");
  await context.close();
}
await browser.close();
