// Nothing plays by itself; the question clock is one steady loop that stops
// on answer.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { setup } from "./fixtures/leaderboard-http.mjs";
const { chromium } = createRequire(import.meta.url)(
  join(process.env.RUNNER_TEMP!, "visual-node/node_modules/playwright"),
);
const origin = process.env.SETTINGS_ORIGIN ?? "http://127.0.0.1:8117";
const browser = await chromium.launch();
const context = await browser.newContext({
  locale: "tr-TR",
  viewport: { width: 390, height: 844 },
});
await setup().install(context);
await context.addInitScript(() => {
  const playing: { loop: boolean; seconds: number }[] = [];
  (window as unknown as { loops: typeof playing }).loops = playing;
  const node = AudioBufferSourceNode.prototype;
  const { start, stop } = node;
  const entries = new WeakMap<object, (typeof playing)[number]>();
  node.start = function (...args) {
    const entry = { loop: this.loop, seconds: this.buffer?.duration ?? 0 };
    entries.set(this, entry);
    if (entry.loop) playing.push(entry);
    return start.apply(this, args as []);
  };
  node.stop = function (...args) {
    const index = playing.indexOf(entries.get(this)!);
    if (index >= 0) playing.splice(index, 1);
    return stop.apply(this, args as []);
  };
});
const page = await context.newPage();
const loops = () =>
  page.evaluate(() =>
    (window as unknown as { loops: { seconds: number }[] }).loops
      .map((l) => Math.round(l.seconds))
      .sort((a, b) => a - b),
  );
const until = async (count: number, what: string) => {
  for (let i = 0; i < 40 && (await loops()).length !== count; i++)
    await page.waitForTimeout(100);
  assert.equal((await loops()).length, count, what);
};
await page.goto(`${origin}/settings`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /^Ses, / }).click();
await page
  .getByRole("switch", { name: "Ses Efektleri", exact: true })
  .waitFor();
assert.equal(await page.getByText("Müzik", { exact: true }).count(), 0);
await until(0, "no music after a touch");
await page.goto(origin, { waitUntil: "networkidle" });
await page
  .getByRole("button", { name: "Yolculuğa Devam Et", exact: true })
  .click();
await page.getByRole("button", { name: "Başla", exact: true }).click();
const options = page.getByRole("button", { name: /^\S\. / });
await options.first().waitFor();
await until(1, "one clock plays behind a question");
await page.waitForTimeout(3000);
assert.equal((await loops()).length, 1, "the clock is never restarted");
await options.first().click();
await until(0, "the clock stops with the answer");
await browser.close();
console.log("question clock: ok");
