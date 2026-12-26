// Turns raw captures into store images. Raw UI pixels are only scaled.
//   node store/surum-20261223/araclar/magaza-gorseli.mjs <raw-dir> <out-dir>
// Raw layout: <raw-dir>/<set>/<tr|en>/<shot-id>.png (sets are listed below).
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)),
  repo = resolve(here, "../../..");
const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.RUNNER_TEMP
    ? join(process.env.RUNNER_TEMP, "visual-node/node_modules/playwright")
    : "playwright",
);
const [raw, out] = process.argv.slice(2).map((p) => resolve(p));
const { shots } = JSON.parse(readFileSync(join(here, "../shots.json"), "utf8"));
/** `text: false`: Google asks tablets to show the app without added copy. */
const sets = {
  "iphone-6.9": { size: [1320, 2868], frame: true, text: true },
  "iphone-6.3": {
    size: [1206, 2622],
    frame: true,
    text: true,
    from: "iphone-6.9",
  },
  "ipad-13": { size: [2064, 2752], frame: true, text: true },
  "play-telefon": { size: [1080, 1920], frame: false, text: true, play: true },
  "play-tablet-7": { size: [1080, 1920], text: false, play: true },
  "play-tablet-10": { size: [1440, 2560], text: false, play: true },
};
const data = (path, type) =>
  `data:${type};base64,${readFileSync(path).toString("base64")}`;
const font = data(
  join(repo, "assets/fonts/trivia/figtree-800.ttf"),
  "font/ttf",
);
const star =
  "M50 0L64.6 14.6H85.4V35.4L100 50L85.4 64.6V85.4H64.6L50 100L35.4 85.4H14.6V64.6L0 50L14.6 35.4V14.6H35.4Z";
const motif = (size, place, opacity) =>
  `<svg viewBox="0 0 100 100" style="position:absolute;width:${size};${place};opacity:${opacity}"><path d="${star}" fill="#fff"/></svg>`;
const html = (shot, language, set, image) => {
  const [w, h] = set.size;
  if (!set.text)
    return `<style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}</style><img src="${image}">`;
  const wide = w / h > 0.65,
    head = set.play ? 0.185 : wide ? 0.16 : 0.2,
    side = set.play ? 0.1 : wide ? 0.1 : 0.085,
    radius = wide ? 0.035 : 0.085;
  const shell = w * (1 - side * 2);
  return `<style>
@font-face{font-family:F;src:url(${font})}
*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;position:relative;background:linear-gradient(165deg,${shot.bg[0]},${shot.bg[1]});font-family:F}
h1{position:absolute;left:4%;right:4%;top:${h * 0.022}px;height:${h * (head - 0.022)}px;display:flex;align-items:center;justify-content:center;text-align:center;white-space:pre-line;color:${shot.ink ?? "#fff"};font-size:${Math.min(w * 0.1, h * (head - 0.022) * 0.4)}px;line-height:1.1;letter-spacing:-.02em;font-weight:800}
.shell{position:absolute;left:${w * side}px;top:${h * head}px;width:${shell}px;border-radius:${shell * radius + (set.frame ? w * 0.014 : w * 0.006)}px;padding:${set.frame ? w * 0.014 : w * 0.006}px;background:${set.frame ? "#0D1326" : "#fff"};box-shadow:0 ${h * 0.012}px ${h * 0.04}px rgba(10,14,50,.42)}
img{width:100%;display:block;border-radius:${shell * radius}px}
</style>${motif("62%", "left:-26%;top:-8%", 0.1)}${motif("70%", "right:-34%;top:34%", 0.09)}${motif("20%", "right:5%;top:2.2%", 0.12)}
<h1>${shot[language]}</h1><div class="shell"><img src="${image}"></div>`;
};
const browser = await chromium.launch();
let made = 0;
const missing = [];
for (const [name, set] of Object.entries(sets))
  for (const language of ["tr", "en"])
    for (const shot of shots) {
      if (set.play && !shot.play) continue;
      const file = join(raw, set.from ?? name, language, `${shot.id}.png`);
      if (!existsSync(file)) {
        missing.push(`${set.from ?? name}/${language}/${shot.id}`);
        continue;
      }
      const page = await browser.newPage({
        viewport: { width: set.size[0], height: set.size[1] },
      });
      await page.setContent(html(shot, language, set, data(file, "image/png")));
      await page.evaluate(() => document.fonts.ready);
      const folder = join(out, name, language);
      mkdirSync(folder, { recursive: true });
      // JPEG carries no alpha channel, which both stores require.
      await page.screenshot({
        path: join(folder, `${shot.id}.jpg`),
        type: "jpeg",
        quality: 94,
      });
      await page.close();
      made++;
    }
/** Google Play feature graphic: no device, no badge, key words kept central. */
const feature = {
  tr: ["İslami Quiz", "100 bölümlük bilgi yolculuğu"],
  en: ["İslami Quiz", "A journey of 100 stages"],
};
for (const [language, [title, line]] of Object.entries(feature)) {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 500 },
  });
  await page.setContent(`<style>
@font-face{font-family:F;src:url(${font})}
*{margin:0;box-sizing:border-box}
body{width:1024px;height:500px;overflow:hidden;position:relative;background:linear-gradient(120deg,#0C9C8E,#3B1FA8);font-family:F;color:#fff}
.t{position:absolute;left:76px;top:0;bottom:0;width:470px;display:flex;flex-direction:column;justify-content:center;gap:16px}
.i{width:96px;height:96px;border-radius:24px;box-shadow:0 10px 24px rgba(10,14,50,.35)}
h1{font-size:66px;line-height:1.05;letter-spacing:-.02em}p{font-size:31px;line-height:1.25}
.a{position:absolute;right:56px;top:78px;width:400px;filter:drop-shadow(0 18px 26px rgba(10,14,50,.4))}
</style>${motif("430px", "right:14px;top:34px", 0.16)}${motif("300px", "left:-130px;top:-120px", 0.1)}${motif("200px", "left:420px;top:380px", 0.09)}
<div class="t"><img class="i" src="${data(join(repo, "assets/images/icon.png"), "image/png")}"><h1>${title}</h1><p>${line}</p></div>
<img class="a" src="${data(join(repo, "assets/art/journey/hero.png"), "image/png")}">`);
  await page.evaluate(() => document.fonts.ready);
  const folder = join(out, "play-tanitim", language);
  mkdirSync(folder, { recursive: true });
  await page.screenshot({
    path: join(folder, "tanitim-1024x500.jpg"),
    type: "jpeg",
    quality: 94,
  });
  await page.close();
  made++;
}
await browser.close();
console.log(`${made} store images written to ${out}`);
if (missing.length) {
  console.log(`Missing captures:\n  ${[...new Set(missing)].join("\n  ")}`);
  process.exitCode = 1;
}
