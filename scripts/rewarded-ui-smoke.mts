// Real UI, storage and question clock; simulated ad service only. No live traffic.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { availableQuestions } from "../src/content/play";
import { withEasyQuestions } from "../src/content/easy";
import { puzzles } from "../src/content/puzzles";
import { emptyData, STORAGE_KEY } from "../src/storage/schema";
import { extraQuestDays, questXp } from "../src/domain/scoring/quests";
import { stats } from "../src/domain/game/engine";
import {
  letterPuzzle,
  matchPairs,
  orderItems,
} from "../src/domain/journey/activities";
import { progressTo } from "./fixtures/journey-progress";
import { setup } from "./fixtures/leaderboard-http.mjs";
import {
  installRewardedFixture,
  settleReward,
} from "./fixtures/rewarded-ui.mjs";
const { chromium } = createRequire(import.meta.url)(
  join(process.env.RUNNER_TEMP!, "visual-node/node_modules/playwright"),
);
const browser = await chromium.launch({
  headless: true,
  ...(process.env.SETTINGS_BROWSER_CHANNEL
    ? { channel: process.env.SETTINGS_BROWSER_CHANNEL }
    : {}),
});
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117";
assert.equal(new URL(origin).hostname, "127.0.0.1");
const root = "artifacts/rewarded-ui";
await mkdir(root, { recursive: true });

const checks: string[] = [];
let page: Awaited<ReturnType<typeof browser.newPage>>;
async function fresh(ready = true, dark = false, saved?: string) {
  const context = await browser.newContext({
    locale: "tr-TR",
    viewport: { width: 390, height: 844 },
    colorScheme: dark ? "dark" : "light",
    reducedMotion: "reduce",
  });
  context.setDefaultTimeout(20_000);
  await setup().install(context);
  await context.addInitScript(
    ({ key, dark, saved }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          saved ??
            JSON.stringify({
              version: 1,
              profile: {
                name: "Oyuncu",
                avatar: 0,
                theme: dark ? "dark" : "light",
                reduceMotion: true,
              },
              games: [],
            }),
        );
    },
    { key: STORAGE_KEY, dark, saved },
  );
  await installRewardedFixture(context, ready);
  page = await context.newPage();
  await page.goto(origin, { waitUntil: "networkidle" });
  await page.getByTestId("studio-intro").waitFor({ state: "hidden" });
  await page
    .getByRole("button", {
      name: /^Toplam \d+ doğru cevap ver/,
    })
    .waitFor();
  return context;
}
async function shot(name: string) {
  await page.evaluate(() => document.fonts.ready);
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  await page.screenshot({ path: join(root, name + ".png") });
}
async function currentQuestion() {
  const titles = await page.getByRole("heading").allTextContents();
  const candidates = [
    ...withEasyQuestions(availableQuestions),
    ...puzzles,
  ].filter((q) => titles.includes(q.question));
  const labels = await page.getByRole("button").allTextContents();
  const q = candidates.find((q) => {
    const answer = q.options.find((o) => o.id === q.correctOptionId)!.text;
    const parts = q.id.startsWith("pz-")
      ? answer.split(/ · | = | → | ← /u)
      : [];
    return (
      !parts.length ||
      parts.every((part) => labels.some((label) => label.trim() === part))
    );
  });
  assert(q, "Question must belong to the unchanged source bank");
  return {
    id: q.id,
    options: q.options.map((o) => o.text),
    correct: q.options.findIndex((o) => o.id === q.correctOptionId),
    explanation: q.explanation,
  };
}
async function reply() {
  const q = await currentQuestion();
  if (await page.getByTestId("activity-word").count()) {
    const box = page.getByTestId("activity-word"),
      { answer, tiles } = letterPuzzle(q, "tr");
    const used = new Set<number>();
    // Revealed tiles are disabled. Do not tap or re-use them.
    const buttons = box.getByRole("button", { name: /harfi$/ });
    for (let i = 0; i < tiles.length; i++)
      if (await buttons.nth(i).isDisabled()) used.add(i);
    const given = used.size;
    for (const l of answer.slice(1 + given)) {
      const at = tiles.findIndex((x, i) => x === l && !used.has(i));
      assert(at >= 0);
      used.add(at);
      await buttons.nth(at).click();
    }
  } else if (await page.getByTestId("activity-match").count()) {
    const box = page.getByTestId("activity-match");
    for (const [a, b] of matchPairs(q)) {
      await box.getByRole("button", { name: a, exact: true }).first().click();
      await box.getByRole("button", { name: b, exact: true }).last().click();
    }
  } else if (await page.getByTestId("activity-order").count()) {
    for (const item of orderItems(q))
      await page.getByRole("button", { name: item, exact: true }).click();
  } else if (await page.getByTestId("activity-truefalse").count()) {
    const truth =
      (await page.getByTestId("activity-truefalse").innerText())
        .split("\n")[0]!
        .trim() === q.options[q.correct];
    await page
      .getByRole("button", { name: truth ? "Doğru" : "Yanlış", exact: true })
      .click();
  } else {
    const choices = page.getByRole("button", { name: /^[ABCD]\. / });
    const names = await choices.evaluateAll((es) =>
      es.map((e) => e.getAttribute("aria-label")),
    );
    const at = names.findIndex((s) => s?.slice(3) === q.options[q.correct]);
    assert(at >= 0);
    await choices.nth(at).click();
  }
}
try {
  for (const dark of [false, true]) {
    const context = await fresh(true, dark);
    await shot(dark ? "home-dark" : "home-light");
    await page.getByTestId("extra-quest").scrollIntoViewIfNeeded();
    await shot(dark ? "extra-quest-dark" : "extra-quest-light");
    await page
      .getByRole("button", {
        name: /^Toplam \d+ doğru cevap ver/,
      })
      .click();
    await page.getByTestId("hint-card").waitFor();
    await shot(dark ? "hint-options-dark" : "hint-options-light");
    if (!dark) {
      for (let n = 1; n <= 2; n++) {
        await page.getByText(`Soru ${n} / 10`, { exact: true }).waitFor();
        const hint = page.getByTestId("hint-card");
        await hint.getByRole("button", { name: /^Reklam İzle:/ }).click();
        const time = page.getByLabel(/^Kalan süre \d+ saniye$/);
        const before = await time.getAttribute("aria-label");
        await page.waitForTimeout(2200);
        assert.equal(
          await time.getAttribute("aria-label"),
          before,
          "Question clock holds during the ad",
        );
        await settleReward(page);
        await hint.waitFor({ state: "hidden" });
        const choices = page.getByRole("button", { name: /^[ABCD]\. / });
        assert.equal(await choices.count(), 4);
        let disabled = 0;
        for (const choice of await choices.all())
          if (await choice.isDisabled()) disabled++;
        assert.equal(disabled, 2, "Exactly two incorrect choices disabled");
        await reply();
      }
      await page.getByText("Soru 3 / 10", { exact: true }).waitFor();
      assert.equal(
        await page.getByTestId("hint-card").count(),
        0,
        "Maximum two earned hints per round",
      );
      assert.deepEqual(
        await page.evaluate(() => window.__rewardProbe.calls),
        [1, 1],
      );
      checks.push("two wrong options removed; clock held; two-hint round cap");
    }
    await context.close();
  }
  {
    // The letters wait at stage 7 of the journey.
    const context = await fresh(true, false, progressTo(7));
    await page.goto(origin + "/journey", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Başla", exact: true }).click();
    await page.getByTestId("hint-card").waitFor();
    const before = await page.getByTestId("activity-word").innerText();
    await page
      .getByTestId("hint-card")
      .getByRole("button", { name: /^Reklam İzle:/ })
      .click();
    await settleReward(page, "dismissed");
    assert.equal(
      await page.getByTestId("activity-word").innerText(),
      before,
      "Dismissal grants no letters",
    );
    await page
      .getByTestId("hint-card")
      .getByRole("button", { name: /^Reklam İzle:/ })
      .click();
    await settleReward(page);
    await page.getByTestId("hint-card").waitFor({ state: "hidden" });
    assert.notEqual(
      await page.getByTestId("activity-word").innerText(),
      before,
    );
    await shot("hint-letters-earned");
    await reply();
    await page.getByText("Soru 2 / 10", { exact: true }).waitFor();
    checks.push(
      "word letters earned only after reward; dismissed ad grants nothing",
    );
    await context.close();
  }
  {
    const context = await fresh(false);
    assert.equal(await page.getByTestId("extra-quest").count(), 0);
    await page
      .getByRole("button", {
        name: /^Toplam \d+ doğru cevap ver/,
      })
      .click();
    await page.getByText("Soru 1 / 10", { exact: true }).waitFor();
    assert.equal(await page.getByTestId("hint-card").count(), 0);
    await reply();
    await page.getByText("Soru 2 / 10", { exact: true }).waitFor();
    checks.push("no ready ad: hidden offers, game continues");
    await context.close();
  }
  {
    console.log("extra quest round");
    const context = await fresh();
    await page
      .getByTestId("extra-quest")
      .getByRole("button", { name: /^Reklam İzle:/ })
      .click();
    await settleReward(page);
    for (let i = 1; i <= 10; i++) {
      await page.getByText(`Soru ${i} / 10`, { exact: true }).waitFor();
      await reply();
    }
    await page
      .getByText("Sonucun bu cihazda kaydedildi.", { exact: false })
      .waitFor();
    const stored = JSON.parse(
      await page.evaluate((key) => localStorage.getItem(key)!, STORAGE_KEY),
    );
    assert.equal(stored.games.length, 1);
    assert.equal(stored.games[0].extraQuest, true);
    assert.equal(stats(stored.games[0]).correct, 10);
    assert.equal(extraQuestDays(stored.games).length, 1);
    assert.equal(questXp(stored.games), 50);
    assert.deepEqual(stored.profile, {
      ...emptyData().profile,
      theme: "light",
      reduceMotion: true,
    });
    await page.goto(origin, { waitUntil: "networkidle" });
    await page.getByTestId("extra-quest").waitFor();
    assert.equal(
      await page.getByTestId("extra-quest").getByRole("button").count(),
      0,
      "Completed extra quest cannot reward again today",
    );
    await page.getByTestId("extra-quest").scrollIntoViewIfNeeded();
    await shot("extra-quest-completed");
    checks.push(
      "earned extra quest, 10 answers, one +50XP day, saved/reloaded, no duplicate offer",
    );
    await context.close();
  }
  await writeFile(
    join(root, "acceptance.json"),
    JSON.stringify(
      {
        passed: true,
        adService: "simulated",
        nativeSdkTested: false,
        liveAccounts: false,
        checks,
      },
      null,
      2,
    ),
  );
  console.log("rewarded UI smoke: ok", checks);
} catch (error) {
  if (page! && !page.isClosed()) {
    await page.screenshot({ path: join(root, "failure.png") });
    await writeFile(
      join(root, "failure.txt"),
      await page.locator("body").innerText(),
    );
  }
  throw error;
} finally {
  await browser.close();
}
