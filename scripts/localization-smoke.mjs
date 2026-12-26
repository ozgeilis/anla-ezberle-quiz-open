// Fresh guest browser contexts only; no hosted API, user accounts or real advertising.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ??
    join(process.env.RUNNER_TEMP, "visual-node/node_modules/playwright"),
);
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117";
const output = process.env.LOCALIZATION_ARTIFACTS ?? "artifacts/localization";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHANNEL
    ? { channel: process.env.PLAYWRIGHT_CHANNEL }
    : {}),
});
const checks = [];
// Match Turkish words, not the substring "hangi" in English "changing".
const untranslatedQuizCopy = /\b(?:hangi|kimdir|Soru \d|Doğru cevap)\b/i;
assert(!untranslatedQuizCopy.test("Changing sides and exchanging money"));
assert(untranslatedQuizCopy.test("Hangi seçenek?"));
const allEnglishRows = readdirSync("src/localization/questions")
  .filter((name) => /^en-.*\.json$/.test(name))
  .flatMap((name) =>
    JSON.parse(readFileSync(join("src/localization/questions", name), "utf8")),
  );
const reviewedPrompts = new Map(
  allEnglishRows.map((row) => [row.question, row]),
);
// Easy and added questions carry their own English text and are still drafts:
// they are compared with that text and reported apart from the reviewed bank.
const played = spawnSync(
  process.execPath,
  [
    "--import",
    "tsx",
    "-e",
    'import {stageBank} from "./src/content/play.ts"; import {localizeQuestion} from "./src/localization/questions/catalog.ts"; process.stdout.write(JSON.stringify(stageBank("production","en").map(q=>{const e=localizeQuestion(q,"en",74);return {question:e.question,options:e.options.map(o=>({text:o.text}))}})))',
  ],
  { encoding: "utf8", maxBuffer: 1e8 },
);
assert.equal(played.status, 0, played.stderr);
const draftPrompts = new Map(
  JSON.parse(played.stdout)
    .filter((row) => !reviewedPrompts.has(row.question))
    .map((row) => [row.question, row]),
);
let draftsShown = 0;
const sourceEnglishReady =
  allEnglishRows.length === 3000 &&
  allEnglishRows.every(
    (row) =>
      row.reviewStatus === "approved" &&
      row.review.releaseApproved &&
      row.review.contentApproved &&
      row.review.sourceCompared,
  ) &&
  Object.values(
    JSON.parse(readFileSync("src/localization/readiness.json", "utf8")),
  ).every((value) => value === true);
try {
  for (const locale of ["tr-TR", "en-US", "fr-FR"]) {
    const language = locale === "tr-TR" ? "tr" : "en";
    const ctx = await browser.newContext({
      locale,
      viewport: { width: 390, height: 844 },
    });
    ctx.setDefaultTimeout(15_000);
    await ctx.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort(),
    );
    const page = await ctx.newPage();
    await page.goto(origin);
    await page
      .getByRole("button", {
        name:
          language === "tr"
            ? "Hemen Oyna, kategorilerden karışık 10 soru"
            : "Quick Play, 10 mixed questions from the categories",
        exact: true,
      })
      .waitFor();
    assert.equal(await page.locator("html").getAttribute("lang"), language);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    assert.equal(
      await page.title(),
      language === "tr" ? "İslami Quiz" : "Islamic Quiz",
    );
    await page
      .getByRole("button", {
        name: language === "tr" ? "Ayarlar" : "Settings",
        exact: true,
      })
      .click();
    await page.getByRole("radio", { name: "English", exact: true }).click();
    await page
      .getByRole("heading", { name: "Settings", exact: true })
      .waitFor();
    await page.reload();
    await page.getByRole("radio", { name: "English", exact: true }).waitFor();
    assert.equal(
      await page
        .getByRole("radio", { name: "English", exact: true })
        .getAttribute("aria-checked"),
      "true",
    );
    await page.goto(`${origin}/profile`);
    await page
      .getByRole("heading", { name: "My Profile", exact: true })
      .waitFor();
    await page
      .getByRole("heading", { name: "My Statistics", exact: true })
      .waitFor();
    await page.getByText("Games Played", { exact: true }).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: join(output, `${locale}-english-profile.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/achievements`);
    await page.getByRole("heading", { name: "Badges", exact: true }).waitFor();
    await page.getByText("First Hill", { exact: true }).first().waitFor();
    await page
      .getByText("Rozetler", { exact: true })
      .waitFor({ state: "hidden" });
    await page.screenshot({
      path: join(output, `${locale}-english-badges.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/account-delete`);
    await page
      .getByRole("heading", { name: "Delete My Account", exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "Sign In to My Account", exact: true })
      .waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.goto(`${origin}/settings/notifications`);
    await page
      .getByRole("heading", { name: "Notification Settings", exact: true })
      .waitFor();
    await page.getByText("Friend Requests", { exact: true }).waitFor();
    await page.getByText("Room Notifications", { exact: true }).waitFor();
    await page.goto(`${origin}/privacy`);
    await page
      .getByRole("heading", { name: "Privacy Policy", exact: true })
      .waitFor();
    await page.getByText("Your language preference", { exact: true }).waitFor();
    await page
      .getByText("Last updated: 26 December 2026", { exact: true })
      .waitFor();
    await page
      .getByText("Data processed for online services", { exact: true })
      .waitFor();
    await page
      .getByText("Retention and technical limits", { exact: true })
      .waitFor();
    await page
      .getByText("Çevrimiçi hizmet için işlenen veriler", { exact: true })
      .waitFor({ state: "hidden" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: join(output, `${locale}-english-privacy.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/settings/sound`);
    await page
      .getByRole("heading", { name: "Sound Effects", exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "Try the sound", exact: true })
      .waitFor();
    await page.goto(`${origin}/settings/theme`);
    await page
      .getByRole("radio", { name: "Light Theme preview", exact: true })
      .waitFor();
    await page
      .getByRole("radio", { name: "Dark Theme preview", exact: true })
      .waitFor();
    await page
      .getByRole("radio", { name: "Follow system theme", exact: true })
      .waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: join(output, `${locale}-english-theme.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/live?code=ABC234`);
    await page
      .getByRole("heading", { name: "Play with Friends", exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "Sign In with My Account", exact: true })
      .waitFor();
    await page
      .getByText(
        "Your invitation code is ABC234. It will be kept after sign-in.",
        { exact: true },
      )
      .waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: join(output, `${locale}-english-live-guest.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/online/players`);
    await page
      .getByRole("heading", { name: "Find Players", exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "Sign in to your account", exact: true })
      .waitFor();
    await page.goto(`${origin}/online/blocked`);
    await page
      .getByRole("heading", { name: "Blocked Players", exact: true })
      .waitFor();
    await page
      .getByText("Sign in with your permanent account.", { exact: true })
      .waitFor();
    await page.goto(`${origin}/ranking`);
    await page
      .getByRole("heading", { name: "Rankings", exact: true })
      .waitFor();
    await page.getByRole("tab", { name: "Global", exact: true }).waitFor();
    await page.getByRole("tab", { name: "My Friends", exact: true }).click();
    await page.getByRole("button", { name: "Sign In", exact: true }).waitFor();
    await page.getByRole("tab", { name: "My Records", exact: true }).click();
    await page
      .getByRole("heading", { name: "Your Score History", exact: true })
      .waitFor();
    await page.getByText("Your first score awaits!", { exact: true }).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: join(output, `${locale}-english-records.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/online/notification/invalid-id`);
    await page
      .getByText("Sign in with the account that received this notification.", {
        exact: true,
      })
      .waitFor();
    await page.goto(`${origin}/results`);
    await page
      .getByText("Play another round for a new result!", { exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "My history", exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "Return home", exact: true })
      .waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.goto(`${origin}/results/review`);
    await page
      .getByRole("heading", { name: "Let's learn together", exact: true })
      .waitFor();
    await page
      .getByText("There is no result to review in this session.", {
        exact: true,
      })
      .waitFor();
    await page.goto(`${origin}/quiz`);
    await page.getByText("Ready for a new round?", { exact: true }).waitFor();
    await page
      .getByRole("button", { name: "Return home", exact: true })
      .waitFor();
    await page.goto(`${origin}/duel`);
    await page
      .getByRole("heading", { name: "Challenge a friend", exact: true })
      .waitFor();
    await page
      .getByText("10 questions. Two players. One duel.", { exact: true })
      .waitFor();
    await page
      .getByText("Local Demo · No online connection", { exact: true })
      .waitFor();
    assert(
      !/Oyuncu|Düello|Arkadaşına/.test(await page.locator("body").innerText()),
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: join(output, `${locale}-english-demo.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/online`);
    await page.getByText("Sign in", { exact: true }).first().waitFor();
    const email = page.getByRole("textbox", { name: "Email", exact: true });
    await email.waitFor();
    assert.equal(await email.getAttribute("type"), "email");
    await page
      .getByRole("button", { name: "Create Account", exact: true })
      .click();
    await page.getByText("Create an account", { exact: true }).waitFor();
    await page
      .getByRole("button", { name: "Create My Account", exact: true })
      .waitFor();
    await page.goto(`${origin}/online/forgot-password`);
    await page
      .getByRole("heading", { name: "Forgot Password", exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "Send Password Reset Link", exact: true })
      .waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.goto(`${origin}/online/verify-email`);
    await page
      .getByRole("heading", { name: "Verify your email", exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: "Resend Verification Email", exact: true })
      .waitFor();
    await page.screenshot({
      path: join(output, `${locale}-english-verification.png`),
      fullPage: true,
    });
    await page.goto(`${origin}/categories`);
    await page
      .getByRole("radiogroup", { name: "Category selection", exact: true })
      .waitFor();
    await page
      .getByRole("radio", { name: /^Qur'an and Supplications\./ })
      .click();
    await page
      .getByRole("heading", { name: "Quiz Setup", exact: true })
      .waitFor();
    await page
      .getByRole("radio", { name: "Difficulty: Easy", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Start Quiz", exact: true })
      .waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: join(output, `${locale}-english-setup.png`),
      fullPage: true,
    });
    const rounds = locale === "en-US" ? 5 : 1;
    for (let round = 0; round < rounds; round++) {
      await page.goto(origin);
      await page
        .getByRole("button", {
          name: "Quick Play, 10 mixed questions from the categories",
          exact: true,
        })
        .click();
      for (let index = 1; index <= 10; index++) {
        await page
          .getByText(`Question ${index} / 10`, { exact: true })
          .waitFor();
        const choices = page.getByRole("button", { name: /^[ABCD]\. / });
        assert.equal(await choices.count(), 4);
        await page
          .getByLabel("Time remaining: 20 seconds", { exact: true })
          .waitFor();
        const prompt = (await page.getByRole("heading").allTextContents()).find(
          (text) => reviewedPrompts.has(text) || draftPrompts.has(text),
        );
        assert(prompt, "A rendered English prompt must match its bank text");
        const reviewed =
          reviewedPrompts.get(prompt) ?? draftPrompts.get(prompt);
        if (reviewed.review)
          assert(
            reviewed.review.contentApproved && reviewed.review.sourceCompared,
          );
        else draftsShown++;
        const optionLabels = await choices.allTextContents();
        for (const option of reviewed.options)
          assert(optionLabels.some((label) => label.includes(option.text)));
        assert(
          !untranslatedQuizCopy.test(await page.locator("body").innerText()),
          `${locale}, round ${round + 1}, question ${index}: Turkish quiz copy`,
        );
        if (round === 0 && index === 1) {
          await page.screenshot({
            path: join(output, `${locale}-english-question.png`),
            fullPage: true,
          });
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
          );
        }
        await choices.nth((round + index) % 4).click();
      }
      await page
        .getByText("Your result is saved on this device. ✓", { exact: true })
        .waitFor();
      assert.equal(new URL(page.url()).pathname, "/results");
      assert(
        await page
          .getByRole("button", { name: "Return Home", exact: true })
          .isVisible(),
      );
      if (round === 0)
        await page.screenshot({
          path: join(output, `${locale}-english-played-result.png`),
          fullPage: true,
        });
      await page
        .getByRole("button", { name: "Return Home", exact: true })
        .click();
    }
    const progress = await page.evaluate(() =>
      JSON.parse(
        localStorage.getItem("@anla-ezberle-quiz/progress/v1") ?? "null",
      ),
    );
    assert(progress?.games?.length >= rounds);
    assert.equal(
      progress.games.slice(-rounds).flatMap((game) => game.answers).length,
      rounds * 10,
    );
    await page.reload();
    assert.equal(
      (
        await page.evaluate(() =>
          JSON.parse(
            localStorage.getItem("@anla-ezberle-quiz/progress/v1") ?? "null",
          ),
        )
      ).games.length,
      progress.games.length,
    );
    await page.screenshot({
      path: join(output, `${locale}-development-preview.png`),
      fullPage: true,
    });
    checks.push({
      deviceLocale: locale,
      automaticLanguage: language,
      manualChoicePersists: true,
      englishCategoryAndDifficultySetup: true,
      englishAuthFormsWithoutSendingCredentials: true,
      englishSoundAndThemeControls: true,
      englishGuestProfileBadgesAndDeletionCopy: true,
      englishPrivacyPolicyAndNotificationSettings: true,
      englishEmptyResultsCopy: true,
      englishGuestPlayerAndBlockedScreens: true,
      englishEmptyQuizAndReviewCopy: true,
      englishGuestRankingAndPersonalRecords: true,
      englishLiveGuestAndCodePreservation: true,
      englishPrototypeDemoEntryCopy: true,
      englishSoloRoundsCompleted: rounds,
      englishSoloAnswersPersisted: rounds * 10,
      reloadPreservesGameRecords: true,
      realAdvertisingTested: false,
    });
    await ctx.close();
  }
  await writeFile(
    join(output, "browser-acceptance.json"),
    JSON.stringify(
      {
        checks,
        reviewedBankReady: sourceEnglishReady,
        draftPromptsShown: draftsShown,
        fullEnglishReady: sourceEnglishReady && !draftsShown,
        storeSubmissionVerified: false,
        physicalDeviceTested: false,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    `PASS ${checks.length} locale/browser cases including English solo rounds; native and hosted bilingual acceptance remain pending.`,
  );
} finally {
  await browser.close();
}
