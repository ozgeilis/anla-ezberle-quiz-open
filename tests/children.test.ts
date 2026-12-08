import { childSourceLabel } from "../src/features/children/source-label";
import { checkChildReviewEvidence } from "../scripts/fixtures/children-review";
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname, sep } from "node:path";
import ts from "typescript";
import {
  childQuestions,
  playableChildQuestions,
} from "../src/content/children/catalog";
import { auditChildQuestions } from "../src/content/children/audit";
import {
  childQuestionPlayable,
  childTopics,
  type ChildQuestion,
} from "../src/content/children/model";
import {
  createChildRound,
  answerChildRound,
  finishChildRound,
  CHILD_PROGRESS_KEY,
} from "../src/features/children/round";
import {
  decodeChildHistory,
  appendChildRecord,
} from "../src/features/children/history";
import { questionsV74 } from "../src/content/questions/questions-v74";
import { createHash } from "node:crypto";

test("children content has 1,000 aligned bilingual records; content completeness does not assert independent approval", () => {
  const audit = auditChildQuestions(childQuestions);
  assert.deepEqual(audit.errors, []);
  const changed = { ...childQuestions[0]!, correctOptionId: "o4" as const };
  assert.ok(
    auditChildQuestions([changed]).errors.some((error) =>
      error.includes("option identity drift"),
    ),
  );
  assert.equal(audit.authored, 1000);
  assert.equal(audit.releaseReady, true);
  assert.equal(
    auditChildQuestions(childQuestions.slice(0, -1)).releaseReady,
    false,
  );
  assert.equal(
    childQuestions.filter((q) => q.review.independentExpert).length,
    0,
  );
  assert.equal(audit.playable, 1000);
  for (const topic of childTopics) {
    const pool = playableChildQuestions.filter((q) => q.topic === topic);
    assert.equal(pool.length, 100, `${topic}: reviewed batch coverage`);
    assert.equal(new Set(createChildRound(pool, "en").ids).size, 10);
  }
  const adultIds = new Set(questionsV74.map((q) => q.id));
  assert.ok(childQuestions.every((q) => !adultIds.has(q.id)));
  for (const q of childQuestions)
    for (const field of ["source", "translation", "age"] as const) {
      const pending: ChildQuestion = {
        ...q,
        review: { ...q.review, [field]: "pending" },
      };
      assert.equal(childQuestionPlayable(pending), false);
    }
});
test("five ten-question rounds preserve one TR/EN answer key and never invoke advertising or adult XP", () => {
  for (const language of ["tr", "en"] as const) {
    let history = [] as NonNullable<ReturnType<typeof finishChildRound>>[];
    for (let i = 0; i < 5; i++) {
      let round = createChildRound(
        playableChildQuestions,
        language,
        () => 0.37,
      );
      assert.equal(new Set(round.ids).size, 10);
      assert.equal(
        finishChildRound(round, playableChildQuestions, "unfinished", "now"),
        null,
      );
      for (const id of round.ids) {
        const q = playableChildQuestions.find((q) => q.id === id)!;
        assert.equal(q.text.tr.options.length, q.text.en.options.length);
        round = answerChildRound(round, q.correct);
      }
      assert.equal(answerChildRound(round, 1), round);
      const saved = finishChildRound(
        round,
        playableChildQuestions,
        `${language}-${i}`,
        "2026-12-06T12:00:00Z",
      )!;
      assert.equal(saved.correct, 10);
      history = appendChildRecord(history, saved);
      assert.equal(appendChildRecord(history, saved).length, history.length);
    }
    assert.deepEqual(
      decodeChildHistory(JSON.stringify({ version: 1, records: history })),
      history,
    );
    assert.equal(history.length, 5);
    assert.equal(history[0]!.language, language);
  }
  assert.notEqual(CHILD_PROGRESS_KEY, "anla-ezberle");
});
test("invalid or unknown child progress is preserved by refusing to deserialize rather than resetting it", () => {
  assert.deepEqual(decodeChildHistory(null), []);
  for (const raw of [
    "broken",
    '{"version":2,"records":[]}',
    '{"version":1,"records":[{}]}',
  ])
    assert.throws(() => decodeChildHistory(raw));
  const round = createChildRound(playableChildQuestions, "en", () => 0.4);
  assert.equal(answerChildRound(round, -1), round);
  assert.equal(answerChildRound(round, 4), round);
  assert.equal(
    finishChildRound(
      {
        ...round,
        ids: Array(10).fill("kids-missing"),
        answers: Array(10).fill(0),
      },
      playableChildQuestions,
      "invalid",
      "now",
    ),
    null,
  );
});
test("accepted adult bank bytes, IDs, option keys and 3000 entries remain untouched", () => {
  assert.equal(questionsV74.length, 3000);
  const source = readFileSync("src/content/questions/questions-v74.ts");
  assert.equal(
    createHash("sha256").update(source).digest("hex"),
    "f78feafbf0f8c140200fcaa5c1f1e2be0a6845783c8d1922c9bb30380735600c",
  );
});
test("deferred child sources remain isolated and no adult runtime module imports them", () => {
  const child = readFileSync(
    "src/features/children/ChildrenScreen.tsx",
    "utf8",
  );
  assert.doesNotMatch(
    child,
    /useAds|useOnlineAuth|supabase|AdBanner|Linking|fetch\(/,
  );
  const childRoots = ["src/features/children", "src/content/children"].map(
    (p) => resolve(p) + sep,
  );
  for (const relative of readdirSync("src", { recursive: true })) {
    const file = resolve("src", String(relative));
    if (
      !/\.tsx?$/.test(file) ||
      childRoots.some((root) => file.startsWith(root))
    )
      continue;
    const imports = ts.preProcessFile(
      readFileSync(file, "utf8"),
      true,
      true,
    ).importedFiles;
    for (const dependency of imports) {
      const target = dependency.fileName.startsWith("@/")
        ? resolve("src", dependency.fileName.slice(2))
        : dependency.fileName.startsWith(".")
          ? resolve(dirname(file), dependency.fileName)
          : "";
      assert.ok(
        !childRoots.some((root) => (target + sep).startsWith(root)),
        `${relative} exposes deferred child code: ${dependency.fileName}`,
      );
    }
  }
});

test("reviewed wording, sources and answer identities cannot change under an old comparison claim", () => {
  const report = JSON.parse(
    readFileSync("docs/premium-kids-20261206/CONTENT-REVIEW.json", "utf8"),
  );
  assert.deepEqual(
    checkChildReviewEvidence(childQuestions, report.reviews),
    [],
  );
  const first = childQuestions[0]!;
  const changed: ChildQuestion = {
    ...first,
    text: {
      ...first.text,
      en: { ...first.text.en, question: "Changed wording?" },
    },
  };
  assert.ok(
    checkChildReviewEvidence(
      [changed, ...childQuestions.slice(1)],
      report.reviews,
    ).some((e) => e.includes("reviewed content changed")),
  );
  assert.ok(
    checkChildReviewEvidence(childQuestions, []).some((e) =>
      e.includes("missing editorial evidence"),
    ),
  );
});

test("child source labels retain locators in both languages without editorial status or access notes", () => {
  assert.equal(
    childSourceLabel(
      {
        url: "https://quran.com/12/4",
        locator:
          "Qur'an 12:4, Ibn Kathir abridged; passage compared 2026-12-06",
      },
      "tr",
    ),
    "Kur'an 12:4 (İbn Kesîr tefsiri)",
  );
  assert.equal(
    childSourceLabel(
      {
        url: "https://sunnah.com/bukhari:3",
        locator: "Sahih al-Bukhari 3; first revelation account",
      },
      "en",
    ),
    "Sahih al-Bukhari 3",
  );
  assert.equal(
    childSourceLabel(
      {
        url: "https://sunnah.com/tirmidhi:2745",
        locator: "Jami' at-Tirmidhi 2745; source compared",
      },
      "tr",
    ),
    "Tirmizî 2745",
  );
  assert.equal(
    childSourceLabel(
      {
        url: "https://islamansiklopedisi.org.tr/muhammed",
        locator: "TDV Encyclopedia — Muhammad, Life; source compared",
      },
      "en",
    ),
    "TDV Encyclopaedia — Muhammad (Life)",
  );
  assert.equal(
    childSourceLabel(
      {
        url: "https://sunnah.com/tirmidhi:2035",
        locator: "Jami at-Tirmidhi 2035",
      },
      "tr",
    ),
    "Tirmizî 2035",
  );
  assert.equal(
    childSourceLabel(
      {
        url: "https://sunnah.com/ibnmajah:2443",
        locator: "Sunan Ibn Majah 2443; Sahih (Darussalam)",
      },
      "tr",
    ),
    "İbn Mâce 2443",
  );
  assert.equal(
    childSourceLabel(
      {
        url: "https://www.fda.gov/food/buy-store-serve-safe-food/safe-food-handling",
        locator: "FDA — Safe Food Handling, Clean",
      },
      "tr",
    ),
    "FDA — Güvenli Gıda Hazırlama",
  );
  assert.equal(
    childSourceLabel(
      {
        url: "https://www.mouthhealthy.org/all-topics-a-z/flossing",
        locator: "ADA MouthHealthy — Flossing, children and tools",
      },
      "tr",
    ),
    "Amerikan Diş Hekimleri Birliği — Diş Arası Temizliği",
  );
  for (const question of childQuestions)
    for (const source of question.sources)
      for (const language of ["tr", "en"] as const) {
        const label = childSourceLabel(source, language);
        assert.doesNotMatch(
          label,
          /compared|unavailable|pending|source text|passage|search-indexed/i,
        );
        if (source.url.startsWith("https://islamansiklopedisi.org.tr/"))
          assert.ok(
            label.startsWith(
              language === "tr"
                ? "TDV İslâm Ansiklopedisi — "
                : "TDV Encyclopaedia — ",
            ),
            `${question.id}: ${language} attribution must not fall back to editorial metadata`,
          );
      }
});
