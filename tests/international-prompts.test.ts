import assert from "node:assert/strict";
import test from "node:test";
import { stageBank } from "../src/content/play";
import { BANK_VERSION } from "../src/content/questions";
import { questions } from "../src/domain/ramadan/event";
import { languages } from "../src/localization/language";
import { localizeQuestion } from "../src/localization/questions/catalog";
import { displayExplanation } from "../src/localization/questions/explanation";

test("Ramadan and playable questions do not require knowledge of TDV", () => {
  const source = /TDV|Türkiye Diyanet Vakfı/i;
  assert.doesNotMatch(JSON.stringify(questions), source);
  for (const lang of languages) {
    for (const q of stageBank("production", lang)) {
      const row = localizeQuestion(q, lang, BANK_VERSION, true);
      for (const text of [row.question, ...row.options.map((o) => o.text)])
        assert.doesNotMatch(text, source, lang + " " + q.id);
      assert.doesNotMatch(
        displayExplanation(row.explanation),
        /TDV['’]ye göre|according to (the )?TDV/i,
        q.id,
      );
    }
  }
});
