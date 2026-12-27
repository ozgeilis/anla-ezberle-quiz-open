/**
 * Draft captures from the web build, to preview the layouts before the real
 * simulator captures exist. These are not the final store screenshots.
 *   ORIGIN=http://127.0.0.1:8117 pnpm exec tsx .../taslak-cekim.mts <raw-dir>
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { journeyQuestion } from "../../../src/content/puzzles/lookup";
import { journeyStage } from "../../../src/domain/journey/catalog";
import { stageActivity } from "../../../src/domain/journey/activities";
import { localizeQuestion } from "../../../src/localization/questions/catalog";
import { demoRows } from "./ornek-durum.mts";
const { chromium } = createRequire(import.meta.url)(
  join(process.env.RUNNER_TEMP!, "visual-node/node_modules/playwright"),
);
const origin = process.env.ORIGIN ?? "http://127.0.0.1:8117";
const raw = resolve(process.argv[2]!);
const sets = {
  "iphone-6.9": { width: 440, height: 956, scale: 3 },
  "ipad-13": { width: 1032, height: 1376, scale: 2 },
  "play-telefon": { width: 412, height: 746, scale: 3 },
  "play-tablet-7": { width: 600, height: 1067, scale: 1.8 },
  "play-tablet-10": { width: 800, height: 1422, scale: 1.8 },
};
const texts = {
  tr: {
    start: "Başla",
    email: "E-posta",
    password: "Şifre",
    login: "Giriş yap",
    resume: "Oyuna Dön",
  },
  en: {
    start: "Start",
    email: "Email",
    password: "Password",
    login: "Sign in",
    resume: "Back to the Game",
  },
};
const only = process.env.SETS?.split(",");
const browser = await chromium.launch();
for (const [set, view] of Object.entries(sets)) {
  if (only && !only.includes(set)) continue;
  for (const language of ["tr", "en"] as const) {
    const t = texts[language],
      folder = join(raw, set, language);
    mkdirSync(folder, { recursive: true });
    const open = async (stage: number, dark = false) => {
      const rows = demoRows(stage, "Elif");
      const context = await browser.newContext({
        locale: language === "tr" ? "tr-TR" : "en-GB",
        timezoneId: "Europe/Istanbul",
        viewport: { width: view.width, height: view.height },
        deviceScaleFactor: view.scale,
        colorScheme: dark ? "dark" : "light",
        reducedMotion: "reduce",
      });
      await context.addInitScript(
        (saved: { key: string; value: string }[]) =>
          saved.forEach(
            ({ key, value }) =>
              localStorage.getItem(key) ?? localStorage.setItem(key, value),
          ),
        rows,
      );
      const page = await context.newPage();
      page.setDefaultTimeout(20_000);
      const go = async (path: string) => {
        await page.goto(origin + path, { waitUntil: "networkidle" });
        await page.waitForTimeout(2600);
      };
      const shot = (id: string) =>
        page.screenshot({ path: join(folder, `${id}.png`) });
      return { context, page, go, shot };
    };
    /** The first question of a stage, caught in the middle of being answered. */
    const play = async (stage: number, id: string) => {
      const { context, page, go, shot } = await open(stage);
      await go("/journey");
      await page.getByRole("button", { name: t.start, exact: true }).click();
      await page.waitForTimeout(1200);
      const shown = (await page.locator("body").innerText()).split("\n");
      const all = [...journeyStage(stage)!.questionIds]
        .map((q) => localizeQuestion(journeyQuestion(q)!, language, 74))
        .filter((q) => shown.includes(q.question));
      if (id === "02-soru") {
        const q = all[0]!;
        const right = q.options.find((o) => o.id === q.correctOptionId)!.text;
        await page
          .getByRole("button")
          .filter({ hasText: right })
          .first()
          .click();
        await page.waitForTimeout(350);
      } else if (id === "03-eslestirme") {
        // Several match rounds share one question text; use the shown pairs.
        const box = page.getByTestId("activity-match");
        const pairs = all
          .map((q) =>
            q.options
              .find((o) => o.id === q.correctOptionId)!
              .text.split(" · ")
              .map((pair) => pair.split(" = ")),
          )
          .find((list) => list.every(([a]) => shown.includes(a!)))!;
        for (const [a, b] of pairs.slice(0, 2)) {
          await box
            .getByRole("button", { name: a, exact: true })
            .first()
            .click();
          await box
            .getByRole("button", { name: b, exact: true })
            .last()
            .click();
        }
        await page.waitForTimeout(500);
      }
      await shot(id);
      await context.close();
    };
    const first = (kind: string, from: number) => {
      for (let n = from; n <= 40; n++) if (stageActivity(n) === kind) return n;
      throw Error(kind);
    };
    {
      const { context, page, go, shot } = await open(24);
      await go("/online");
      await page
        .getByLabel(t.email, { exact: true })
        .fill("ornek@example.invalid");
      await page
        .getByLabel(t.password, { exact: true })
        .fill("Ornek_Sunucu_1!");
      await page.getByRole("button", { name: t.login, exact: true }).click();
      await page.waitForTimeout(1500);
      await go("/journey");
      await shot("01-yolculuk");
      await go("/");
      await shot("05-ana-sayfa");
      await go("/achievements");
      await shot("06-rozetler");
      await go("/ranking");
      await shot("07-siralama");
      await go("/profile");
      await shot("08-profil");
      await context.close();
    }
    await play(first("quiz", 22), "02-soru");
    await play(first("puzzle", 9), "03-eslestirme");
    await play(first("word", 7), "09-harf");
    {
      const { context, page, go, shot } = await open(24);
      await go("/meclis");
      await page.getByRole("button", { name: t.resume, exact: true }).click();
      await page.getByText("Hira").waitFor();
      await page.waitForTimeout(1500);
      await shot("11-meclis");
      await context.close();
    }
    {
      // A whole round, answered through the real interface.
      const stage = 2;
      const { context, page, go, shot } = await open(stage);
      await go("/journey");
      await page.getByRole("button", { name: t.start, exact: true }).click();
      for (const id of journeyStage(stage)!.questionIds) {
        const q = journeyQuestion(id)!;
        const at = q.options.findIndex((o) => o.id === q.correctOptionId);
        const local = localizeQuestion(q, language, 74);
        await page.getByText(local.question, { exact: true }).waitFor();
        await page
          .getByRole("button")
          .filter({ hasText: local.options[at]!.text })
          .first()
          .click();
      }
      await page.getByTestId("journey-result").waitFor();
      await page.waitForTimeout(3500);
      await shot("04-sonuc");
      await context.close();
    }
    console.log(set, language);
  }
}
await browser.close();
