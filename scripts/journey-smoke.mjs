// Ephemeral CI browser only: local export, blocked external traffic and synthetic Auth.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { journeyQuestion } from "../src/content/puzzles/lookup.ts";
import { localizeQuestion } from "../src/localization/questions/catalog.ts";
import { translate } from "../src/localization/messages.ts";
import { journeyStage } from "../src/domain/journey/catalog.ts";
import { setup } from "./fixtures/leaderboard-http.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require(
  join(process.env.RUNNER_TEMP, "visual-node/node_modules/playwright"),
);
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117";
const root = "artifacts/leaderboard-ui/journey";
await mkdir(root, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.SETTINGS_BROWSER_CHANNEL
    ? { channel: process.env.SETTINGS_BROWSER_CHANNEL }
    : {}),
});
const checks = [];
let last;
async function shot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth + 2,
  );
  assert(fits, name + " horizontal overflow");
  await page.screenshot({ path: join(root, name + ".png") });
}
try {
  for (const language of ["tr", "en"])
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({
        locale: language === "tr" ? "tr-TR" : "en-GB",
        colorScheme: theme,
        reducedMotion: "reduce",
        viewport: { width: 390, height: 844 },
      });
      await setup().install(context);
      const page = await context.newPage(),
        errors = [];
      last = page;
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (e) => {
        if (
          e.type() === "error" &&
          /non-boolean attribute|Each child.*key/.test(e.text())
        )
          errors.push(e.text());
      });
      const t = (key, values) => translate(language, key, values);
      const button = (name) => page.getByRole("button", { name, exact: true });
      await page.goto(origin, { waitUntil: "networkidle" });
      await button(t("journey.continue")).waitFor();
      await shot(page, `${language}-${theme}-home`);
      await button(t("journey.continue")).click();
      await page
        .getByRole("button", {
          name: t("journey.node", {
            stage: 1,
            status: t("journey.current"),
            stars: 0,
          }),
        })
        .waitFor();
      assert(
        await page
          .getByRole("button", {
            name: t("journey.node", {
              stage: 2,
              status: t("journey.locked"),
              stars: 0,
            }),
          })
          .isDisabled(),
      );
      await shot(page, `${language}-${theme}-map`);
      // One road: scrolling up reaches the last stop, one tap comes back.
      await page.mouse.move(200, 480);
      const summit = page.getByRole("button", {
        name: t("journey.node", {
          stage: 100,
          status: t("journey.locked"),
          stars: 0,
        }),
      });
      for (let i = 0; i < 40 && !(await summit.count()); i++) {
        await page.mouse.wheel(0, -400);
        await page.waitForTimeout(60);
      }
      await summit.waitFor();
      await button(t("journey.current")).click();
      await button(t("journey.current")).waitFor({ state: "hidden" });
      await button(t("journey.start")).click();
      for (const [i, id] of journeyStage(1).questionIds.entries()) {
        const q = localizeQuestion(journeyQuestion(id), language, 74);
        await page.getByText(q.question, { exact: true }).waitFor();
        // The displayed order is shuffled; match the canonical correct option by its localized text.
        const correct = q.options.find((o) => o.id === q.correctOptionId).text;
        const answers = page.getByRole("button").filter({ hasText: correct });
        const exactAnswer = page.getByRole("button", {
          name: new RegExp(
            "^[ABCD]\\. " +
              correct.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
              "$",
          ),
        });
        assert.equal(
          await exactAnswer.count(),
          1,
          `${id}: unique correct option`,
        );
        assert((await answers.count()) >= 1);
        if (i === 0) await shot(page, `${language}-${theme}-quiz`);
        await exactAnswer.click();
      }
      await page.getByTestId("journey-result").waitFor();
      await page
        .getByText(t("journey.completeTitle", { stage: 1 }), { exact: true })
        .waitFor();
      await shot(page, `${language}-${theme}-result`);
      await button(t("journey.next")).click();
      // The map opens the lock first; a tap on the new stop then starts it.
      await page.waitForURL(/\/journey\?next=2/);
      const opened = page.getByRole("button", {
        name: t("journey.node", {
          stage: 2,
          status: t("journey.current"),
          stars: 0,
        }),
      });
      await opened.waitFor();
      await page.waitForTimeout(1200);
      await shot(page, `${language}-${theme}-unlocked`);
      await opened.click();
      const next = localizeQuestion(
        journeyQuestion(journeyStage(2).questionIds[0]),
        language,
        74,
      );
      await page.getByText(next.question, { exact: true }).waitFor();
      // Reload is an actual restart of the local app shell, not a progress fixture.
      await page.goto(origin + "/journey", { waitUntil: "networkidle" });
      await page
        .getByRole("button", {
          name: t("journey.node", {
            stage: 1,
            status: t("journey.completed"),
            stars: 3,
          }),
        })
        .waitFor();
      await page
        .getByRole("button", {
          name: t("journey.node", {
            stage: 2,
            status: t("journey.current"),
            stars: 0,
          }),
        })
        .waitFor();
      await page
        .getByRole("tab", { name: t("nav.profile"), exact: true })
        .click();
      await page
        .getByText(t("journey.summary", { completed: 1 }), { exact: true })
        .waitFor();
      await shot(page, `${language}-${theme}-profile`);
      await page.setViewportSize({ width: 320, height: 740 });
      await shot(page, `${language}-${theme}-profile-320`);
      assert.deepEqual(errors, []);
      checks.push(
        `${language}/${theme}: home, map lock, 10 real answers, saved 3 stars, next stage, reload persistence, profile, 320px`,
      );
      await context.close();
    }
  await writeFile(
    join(root, "results.json"),
    JSON.stringify({ passed: true, fixtureOnly: true, checks }, null, 2),
  );
  console.log(
    "Journey UI passed: " + checks.length + " bilingual/theme groups.",
  );
} catch (e) {
  if (last && !last.isClosed()) {
    await last.screenshot({ path: join(root, "failure.png") });
    await writeFile(
      join(root, "failure.txt"),
      String(e) + "\n" + (await last.locator("body").innerText()),
    );
  }
  throw e;
} finally {
  await browser.close();
}
