/**
 * Demo state and Maestro flows for the native store captures.
 *   pnpm exec tsx store/surum-20261223/araclar/yerel-akis.mts <out> <ios|android>
 * Stage questions keep a fixed order, so every tap can be written in advance.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { journeyQuestion } from "../../../src/content/puzzles/lookup";
import {
  stageActivity,
  type StageActivity,
} from "../../../src/domain/journey/activities";
import { journeyStage } from "../../../src/domain/journey/catalog";
import { localizeQuestion } from "../../../src/localization/questions/catalog";
import { demoRows, writeRows } from "./ornek-durum.mts";
const [out, platform] = process.argv.slice(2) as [string, string];
const app = "com.kovynelstudio.anlaezberle";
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
/** Android labels may end with a hair space, hence the optional last sign. */
const literal = (text: string) => text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
const exact = (text: string) => `${literal(text)}.?`;
const y = (value: string) => JSON.stringify(value);
const first = (kind: StageActivity, from: number) => {
  for (let n = from; n <= 40; n++) if (stageActivity(n) === kind) return n;
  throw Error(kind);
};
const stages = {
  main: 24,
  quiz: first("quiz", 22),
  match: first("puzzle", 9),
  word: first("word", 7),
  result: 2,
  sandik: 11,
};
for (const [name, stage] of Object.entries(stages)) {
  writeRows(join(out, "durum", name), demoRows(stage, "Elif"));
}
for (const language of ["tr", "en"] as const) {
  const t = texts[language];
  const folder = join(out, "akis", language);
  mkdirSync(folder, { recursive: true });
  const flow = (name: string, steps: string[], launch = true) =>
    writeFileSync(
      join(folder, `${name}.yaml`),
      `appId: ${app}\n---\n${launch ? "- launchApp:\n    clearState: false\n    stopApp: true\n    permissions: { all: deny }\n- waitForAnimationToEnd:\n    timeout: 9000\n" : ""}${steps.join("\n")}\n`,
    );
  // iOS asks before a link from outside opens the app.
  const go = (path: string) =>
    `- openLink: ${y(`anla-ezberle-quiz://${path}`)}\n${platform === "ios" ? `- runFlow:\n    when:\n      visible: "Open|Aç"\n    commands:\n      - tapOn: "Open|Aç"\n` : ""}- waitForAnimationToEnd:\n    timeout: 6000`;
  const tap = (text: string, extra = "") =>
    `- tapOn:\n    text: ${y(text)}\n    retryTapIfNoChange: false\n    waitToSettleTimeoutMs: 200${extra}`;
  const wait = (text: string, ms = 25_000) =>
    `- extendedWaitUntil:\n    visible: ${y(text)}\n    timeout: ${ms}`;
  const shot = (id: string) => `- takeScreenshot: ${y(id)}`;
  /** Lets scroll indicators fade before a still screen is captured. */
  const still = (id: string) =>
    `- evalScript: "${"${"}var t = Date.now(); while (Date.now() - t < 2500) {}${"}"}"\n${shot(id)}`;
  const begin = [go("/journey"), wait(exact(t.start)), tap(exact(t.start))];
  const questions = (stage: number) =>
    journeyStage(stage)!.questionIds.map((id) => {
      const q = journeyQuestion(id)!;
      const at = q.options.findIndex((o) => o.id === q.correctOptionId);
      const local = localizeQuestion(q, language, 74);
      return { question: local.question, answer: local.options[at]!.text };
    });
  // The visible label comes first, the field with the same name second.
  flow(
    "giris",
    [
      tap(t.email, "\n    index: 1"),
      `- inputText: "ornek@example.invalid"`,
      tap(t.password, "\n    index: 1"),
      `- inputText: "Ornek_Sunucu_1!"`,
      // Back would leave the screen on Android, where no keyboard is shown.
      ...(platform === "ios" ? ["- pressKey: Enter"] : []),
      // The heading above the form has the same words as the button.
      tap(exact(t.login), "\n    index: 1"),
      `- runFlow:\n    when:\n      visible: "Not Now|Şimdi Değil"\n    commands:\n      - tapOn: "Not Now|Şimdi Değil"`,
    ],
    false,
  );
  // A slow machine shows the first "open in" question late; answer it once.
  flow("isinma", [
    go("/"),
    `- tapOn:\n    text: "Open|Aç"\n    optional: true`,
    "- waitForAnimationToEnd:\n    timeout: 5000",
    `- tapOn:\n    text: "Open|Aç"\n    optional: true`,
  ]);
  flow("main", [
    go("/online"),
    // The session survives between sets, so the form may already be gone.
    `- runFlow:\n    file: "giris.yaml"\n    when:\n      visible: ${y(t.email)}`,
    "- waitForAnimationToEnd:\n    timeout: 6000",
    shot("giris-sonrasi"),
    go("/journey"),
    wait(exact(t.start)),
    still("01-yolculuk"),
    go("/"),
    still("05-ana-sayfa"),
    go("/achievements"),
    still("06-rozetler"),
    go("/ranking"),
    wait("Yusuf Kaya.*"),
    still("07-siralama"),
    go("/profile"),
    wait(".*elif_yolda.*"),
    still("08-profil"),
  ]);
  const quiz = questions(stages.quiz)[0]!;
  // The answered state is short: the runner keeps a burst of real frames too.
  flow("quiz", [
    ...begin,
    wait(exact(quiz.question)),
    tap(`[A-D]\\. ${exact(quiz.answer)}.*`),
    shot("02-soru"),
  ]);
  const pairs = questions(stages.match)[0]!
    .answer.split(" · ")
    .map((pair) => pair.split(" = "));
  // Rows near the top: the last row can sit below the edge of a short phone.
  const shownPairs = pairs.filter(([a]) => /h[aâ]li[kq]|rezz|razz/i.test(a!));
  if (shownPairs.length !== 2) throw Error("Match question changed");
  flow("match", [
    ...begin,
    wait(exact(shownPairs[0]![0]!)),
    ...shownPairs.flatMap(([a, b]) => [tap(exact(a!)), tap(exact(b!))]),
    shot("03-eslestirme"),
  ]);
  flow("word", [
    ...begin,
    wait(exact(questions(stages.word)[0]!.question)),
    shot("09-harf"),
  ]);
  flow("result", [
    ...begin,
    ...questions(stages.result).flatMap(({ question, answer }) => [
      wait(exact(question)),
      tap(`[A-D]\\. ${exact(answer)}.*`),
    ]),
    `- extendedWaitUntil:\n    visible: "10 / 10.?"\n    timeout: 25000`,
    "- waitForAnimationToEnd:\n    timeout: 5000",
    still("04-sonuc"),
  ]);
  flow("sandik", [
    go("/journey"),
    tap(".*Sandığı, Sandığın.*"),
    shot("sandik-1"),
    wait("Topla.?"),
    "- waitForAnimationToEnd:\n    timeout: 4000",
    shot("sandik-2"),
    tap("Topla.?"),
    "- waitForAnimationToEnd:\n    timeout: 4000",
    shot("sandik-3"),
    tap(exact(t.start)),
    wait("Ücretsiz · 3.*"),
    shot("sandik-4"),
    tap("Ücretsiz · 3.*"),
    shot("sandik-5"),
  ]);
  // The very first round of a new player, from a phone without any record.
  flow("ilk", [
    ...begin,
    ...questions(1).flatMap(({ question, answer }) => [
      wait(exact(question)),
      tap(`[A-D]\\. ${exact(answer)}.*`),
    ]),
    `- extendedWaitUntil:\n    visible: "10 / 10.?"\n    timeout: 25000`,
  ]);
  flow("paylas", [
    ...begin,
    ...questions(1).flatMap(({ question, answer }) => [
      wait(exact(question)),
      tap(`[A-D]\\. ${exact(answer)}.*`),
    ]),
    `- extendedWaitUntil:\n    visible: "10 / 10.?"\n    timeout: 25000`,
    "- waitForAnimationToEnd:\n    timeout: 6000",
    `- tapOn:\n    text: "Allow|İzin ver|İzin Ver|Şimdi değil|Don.t Allow"\n    optional: true`,
    "- scrollUntilVisible:\n    element: \"Paylaş\"\n    direction: UP",
    tap("Paylaş"),
    "- waitForAnimationToEnd:\n    timeout: 4000",
    shot("sandik-paylas-1"),
    tap("Paylaş.?", "\n    index: 0"),
    "- waitForAnimationToEnd:\n    timeout: 8000",
    shot("sandik-paylas-2"),
    ...(platform === "ios"
      ? [
          `- tapOn:\n    text: "Save Image|Görüntüyü Kaydet|Resmi Kaydet"\n    optional: true`,
          "- waitForAnimationToEnd:\n    timeout: 6000",
          shot("sandik-paylas-3"),
          `- tapOn:\n    text: "Allow|İzin Ver|OK|Tamam"\n    optional: true`,
          "- waitForAnimationToEnd:\n    timeout: 6000",
          shot("sandik-paylas-4"),
        ]
      : []),
  ]);
  flow("meclis", [
    go("/meclis"),
    wait(exact(t.resume)),
    tap(exact(t.resume)),
    wait(".*Hira.*"),
    still("11-meclis"),
  ]);
  flow("dark", [go("/"), still("10-koyu-tema")]);
}
console.log(`Flows ready in ${out}`);
