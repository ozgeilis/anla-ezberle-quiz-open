import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { needsBodyGlyphs } from "../src/theme/font-family";
import manifest from "../docs/visual-reset-20261207/STATIC-FONT-EXPORTS.json";

test("bundled static fonts have unique native identities and retained glyph evidence", () => {
  assert.equal(manifest.length, 10);
  assert.equal(new Set(manifest.map((f) => f.postScriptName)).size, 10);
  for (const font of manifest) {
    assert.equal(
      createHash("sha256").update(readFileSync(font.file)).digest("hex"),
      font.sha256,
    );
    assert(font.turkishGlyphs);
    assert.equal(font.variableAxis, false);
    if (font.file.includes("jakarta")) assert(font.transliterationGlyphs);
  }
});

test("scholarly display strings use Jakarta rather than missing Figtree glyphs", () => {
  assert(needsBodyGlyphs("ṭā Waḍi'ah"));
  assert(needsBodyGlyphs("Ḥadīth and ʿumrah"));
  assert.equal(needsBodyGlyphs("İslami Quiz"), false);
  assert.equal(needsBodyGlyphs(1200), false);
});
