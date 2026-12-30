import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  deviceLanguage,
  LANGUAGE_STORAGE_KEY,
  resolveLanguage,
} from "../src/localization/language";
import { translate } from "../src/localization/messages";
import { createLanguagePreference } from "../src/localization/preference";
import { createRoundLanguages } from "../src/localization/round-language";
import { questionsV74 } from "../src/content/questions/questions-v74";
import {
  englishTranslations,
  englishReleaseReady,
  isEnglishPublicationReady,
  englishContentReady,
  isEnglishContentReviewed,
  localizeQuestion,
  localizeOnlineQuestion,
  TranslationUnavailable,
} from "../src/localization/questions/catalog";
import { auditTranslations } from "../scripts/check-localization";

test("safekeeping and below-cost sale retain distinct source terms and original answer identities", () => {
  const correctText = (id: string) => {
    const source = questionsV74.find((q) => q.id === id)!;
    const shown = localizeQuestion(source, "en", 74, true);
    return shown.options.find((o) => o.id === source.correctOptionId)!.text;
  };
  assert.equal(correctText("new74-general-009"), "Wadi'ah");
  assert.equal(correctText("new74-general-125"), "Waḍi'ah");
  assert.notEqual(
    correctText("new74-general-009"),
    correctText("new74-general-125"),
  );
  for (const id of [
    "new74-general-123",
    "new74-general-124",
    "new74-general-125",
    "new74-general-126",
  ]) {
    const source = questionsV74.find((q) => q.id === id)!;
    const original = source.options.find((o) => o.text === "Vadîa")!;
    assert(original);
    assert.equal(
      localizeQuestion(source, "en", 74, true).options.find(
        (o) => o.id === original.id,
      )!.text,
      "Waḍi'ah",
    );
  }
});

test("first preferred language selects tr/en independently of country; others default to en", () => {
  assert.equal(deviceLanguage(["tr-US"]), "tr");
  assert.equal(deviceLanguage(["en-TR"]), "en");
  assert.equal(deviceLanguage(["fr-TR", "tr-TR"]), "en");
  assert.equal(deviceLanguage(["TR_tr"]), "tr");
  assert.equal(deviceLanguage([]), "en");
  assert.equal(resolveLanguage("en", ["tr"]), "en");
  assert.equal(resolveLanguage("tr", ["en"]), "tr");
  assert.equal(resolveLanguage("invalid", ["tr"]), "tr");
});
test("manual preference survives a new controller without changing any progress/auth key", async () => {
  const records = new Map([
    ["game-record", "unchanged"],
    ["auth-session", "unchanged"],
  ]);
  const storage = {
    getItem: async (key: string) => records.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      records.set(key, value);
    },
  };
  let language = "en";
  await createLanguagePreference(LANGUAGE_STORAGE_KEY, storage, (value) => {
    language = value;
  }).select("tr");
  language = "en";
  await createLanguagePreference(LANGUAGE_STORAGE_KEY, storage, (value) => {
    language = value;
  }).load(["en"]);
  assert.equal(language, "tr");
  assert.equal(records.get("game-record"), "unchanged");
  assert.equal(records.get("auth-session"), "unchanged");
});
test("late storage reads cannot overwrite a new selection; failed writes retain the current language and allow retry", async () => {
  let resolveRead!: (value: string | null) => void;
  let language = "tr",
    fail = true;
  const preference = createLanguagePreference(
    "test",
    {
      getItem: () =>
        new Promise<string | null>((resolve) => {
          resolveRead = resolve;
        }),
      setItem: async () => {
        if (fail) throw new Error("offline storage");
      },
    },
    (value) => {
      language = value;
    },
  );
  const loading = preference.load(["tr"]);
  await assert.rejects(preference.select("en"));
  resolveRead("en");
  await loading;
  assert.equal(language, "tr");
  fail = false;
  await preference.select("en");
  assert.equal(language, "en");
});
test("rapid selections persist in order rather than racing", async () => {
  const calls: string[] = [];
  const preference = createLanguagePreference(
    "test",
    {
      getItem: async () => null,
      setItem: async (_key, value) => {
        calls.push(value);
      },
    },
    () => undefined,
  );
  await Promise.all([preference.select("en"), preference.select("tr")]);
  assert.deepEqual(calls, ["en", "tr"]);
});
test("round-language utility keeps the first binding; renderer integration remains a separate pending gate", () => {
  const rounds = createRoundLanguages();
  assert.equal(rounds.bind("round-1", "tr"), "tr");
  assert.equal(rounds.bind("round-1", "en"), "tr");
  assert.equal(rounds.bind("round-2", "en"), "en");
});
test("all drafts retain source versions, IDs, reference fingerprints and 4 option identities", () => {
  const audit = auditTranslations();
  assert.equal(audit.initialSampleDrafts, 80);
  assert(audit.englishDrafts >= 80);
  assert.equal(
    Object.values(audit.batches).reduce(
      (sum, batch) => sum + batch.questionIds.length,
      0,
    ),
    audit.englishDrafts,
  );
  assert.equal(
    new Set(Object.values(audit.batches).flatMap((batch) => batch.questionIds))
      .size,
    audit.englishDrafts,
  );
  for (const distribution of Object.values(audit.categoryAndDifficultySample)) {
    assert.equal(distribution.easy, 6);
    assert.equal(distribution.medium, 7);
    assert.equal(distribution.hard, 7);
  }
  for (const row of englishTranslations) {
    const source = questionsV74.find((q) => q.id === row.id)!;
    const value = localizeQuestion(source, "en", 74, true);
    assert.equal(value.correctOptionId, source.correctOptionId);
    assert.equal(
      value.options.findIndex((o) => o.id === value.correctOptionId),
      source.options.findIndex((o) => o.id === source.correctOptionId),
    );
    assert.equal(value.sources, source.sources);
    assert.equal(value.categoryId, source.categoryId);
    assert.equal(value.difficulty, source.difficulty);
    assert.equal(localizeQuestion(source, "tr", 74), source);
  }
});
test("option IDs, not array index, preserve corrected historical answer meanings", () => {
  const cases = {
    "learn-akaid-019": "As-Samad",
    "q43-insan-7": "Allah is pleased with them and they are pleased with Him",
    "q49-biruni-001": "Kath",
    "q70-safii-risale":
      "Clearly and separately from its own point of articulation",
  };
  for (const [id, expected] of Object.entries(cases)) {
    const source = questionsV74.find((q) => q.id === id)!;
    const view = localizeQuestion(source, "en", 74, true);
    assert.equal(
      view.options.find((o) => o.id === source.correctOptionId)?.text,
      expected,
    );
  }
});
test("online projection respects shuffled server option IDs and never adds correct-answer/review fields", () => {
  const source = questionsV74.find((q) => q.id === "quran-001")!;
  const question = {
    id: source.id,
    version: source.version,
    prompt: source.question,
    options: [...source.options].reverse(),
  };
  const translated = localizeOnlineQuestion(question, source, 74, "en", true);
  assert.deepEqual(
    Object.keys(translated).sort(),
    ["id", "version", "prompt", "options"].sort(),
  );
  assert.deepEqual(
    translated.options.map((o) => o.id),
    question.options.map((o) => o.id),
  );
  assert.equal(question.prompt, source.question);
  assert.throws(
    () =>
      localizeOnlineQuestion(
        { ...question, prompt: "different historical wording" },
        source,
        74,
        "en",
        true,
      ),
    TranslationUnavailable,
  );
});
test("only content-reviewed translations render; missing and different-bank content never falls back to Turkish", () => {
  const source = questionsV74[0]!;
  assert(localizeQuestion(source, "en", 74).question);
  const reviewed = englishTranslations[0]!;
  assert(isEnglishContentReviewed(reviewed));
  assert(!isEnglishContentReviewed({ ...reviewed, reviewStatus: "draft" }));
  assert(
    !isEnglishContentReviewed({
      ...reviewed,
      review: { ...reviewed.review, contentApproved: false },
    }),
  );
  assert(englishContentReady);
  assert.throws(
    () => localizeQuestion(source, "en", 73, true),
    TranslationUnavailable,
  );
  assert.throws(
    () =>
      localizeQuestion(
        { ...source, version: source.version + 1 },
        "en",
        74,
        true,
      ),
    TranslationUnavailable,
  );
  assert.equal(englishReleaseReady, true);
});
test("interpolation retains values and Auth/game providers are not keyed on the language", () => {
  assert.equal(
    translate("en", "home.daily.completed", { score: 300 }),
    "300 points · Completed",
  );
  const layout = readFileSync("src/localization/LanguageProvider.tsx", "utf8");
  assert(!layout.includes("key={language}"));
  assert(!layout.includes("signOut"));
});

test("next editorial batch excludes all existing drafts and exports only unchanged source identities", async () => {
  const { nextTranslationBatch } = await import("../scripts/translation-batch");
  const existing = new Set(englishTranslations.map((row) => row.id));
  for (const category of ["quran", "prophets", "history", "general"] as const) {
    const batch = nextTranslationBatch(category);
    const remaining = questionsV74.filter(
      (q) => q.categoryId === category && !existing.has(q.id),
    );
    assert.deepEqual(
      batch.map((row) => row.canonicalSource.id),
      remaining.slice(0, 20).map((q) => q.id),
    );
    assert.equal(batch.length, Math.min(20, remaining.length));
    for (const item of batch) {
      assert(!existing.has(item.canonicalSource.id));
      assert.equal(item.canonicalSource.categoryId, category);
      const original = questionsV74.find(
        (q) => q.id === item.canonicalSource.id,
      )!;
      assert.equal(
        item.canonicalSource.correctOptionId,
        original.correctOptionId,
      );
      assert.equal(item.canonicalSource.options, original.options);
      assert(!("question" in item)); // No generated or fake English content.
    }
  }
  assert.throws(() => nextTranslationBatch("quran", 0));
  assert.throws(() => nextTranslationBatch("quran", 81));
});

test("catalogue presentation covers every stable category and preparation reason without changing Turkish labels", async () => {
  const { categories, difficultyName } =
    await import("../src/content/questions");
  const { playCategories, childrenCategory } =
    await import("../src/domain/game/play-categories");
  const { learningTopicsV1 } =
    await import("../src/content/questions/learning-topics-v1");
  const { gameStages } = await import("../src/domain/game/stages");
  const { preparationStatus } =
    await import("../src/features/categories/preparation");
  for (const category of [...categories, ...playCategories, childrenCategory]) {
    assert.equal(
      translate("tr", `category.${category.id}.title`),
      category.title,
    );
    assert(translate("en", `category.${category.id}.title`).trim());
  }
  for (const category of playCategories)
    assert.equal(
      translate("tr", `category.${category.id}.subtitle`),
      category.subtitle,
    );
  for (const topic of learningTopicsV1)
    assert.equal(translate("tr", `topic.${topic.id}`), topic.title);
  for (const stage of gameStages)
    assert.equal(translate("tr", `stage.${stage.id}`), stage.title);
  for (const difficulty of ["easy", "medium", "hard"] as const)
    assert.equal(
      translate("tr", `difficulty.${difficulty}`),
      difficultyName[difficulty],
    );
  const selections = [
    {},
    { difficulty: "easy" as const },
    { category: "mixed" as const },
    { category: "mixed" as const, topic: "quran" as const },
    { playCategory: "children" as const, difficulty: "easy" as const },
    {
      stage: "beginner" as const,
      difficulty: "easy" as const,
      category: "mixed" as const,
    },
    { category: "mixed" as const, difficulty: "easy" as const },
  ];
  for (const pool of [questionsV74, []])
    for (const selection of selections) {
      const status = preparationStatus(pool, selection);
      assert.equal(translate("tr", status.messageKey), status.message);
      assert.notEqual(translate("en", status.messageKey), status.message);
    }
});

test("Auth presentation translates safe errors, password guidance and cooldowns without revealing unknown provider payloads", async () => {
  const { presentAuthText } =
    await import("../src/localization/auth-presentation");
  const { authMessage, authFailureMessage, passwordError } =
    await import("../src/features/online/account");
  const codes = [
    "invalid_credentials",
    "email_address_invalid",
    "validation_failed",
    "request_timeout",
    "unexpected_failure",
    "email_provider_disabled",
    "session_not_found",
    "refresh_token_not_found",
    "bad_code_verifier",
    "pkce_code_verifier_not_found",
    "flow_state_expired",
    "flow_state_not_found",
    "reauthentication_needed",
    "signup_disabled",
    "email_address_not_authorized",
    "email_not_confirmed",
    "over_email_send_rate_limit",
    "over_request_rate_limit",
    "otp_expired",
    "user_already_exists",
    "same_password",
    "weak_password",
  ];
  const known = [
    ...codes.map(authMessage),
    authFailureMessage({ status: 0 }),
    authFailureMessage({ status: 503 }),
    passwordError("short")!,
    passwordError("a".repeat(129))!,
  ];
  for (const text of known) {
    assert.equal(presentAuthText("tr", text), text);
    const english = presentAuthText("en", text);
    assert.notEqual(english, text);
    assert.notEqual(english, translate("en", "auth.error.generic"));
    assert.equal(presentAuthText("tr", english), text);
  }
  assert.equal(
    presentAuthText("en", "Yeni e-posta istemeden önce 47 saniye bekle."),
    "Wait 47 seconds before requesting another email.",
  );
  assert.equal(
    presentAuthText(
      "en",
      "unknown provider description https://example.invalid/?token=private",
    ),
    translate("en", "auth.error.generic"),
  );
  assert.equal(presentAuthText("en", ""), "");
  const provider = readFileSync(
    "src/features/online/OnlineProvider.tsx",
    "utf8",
  );
  const { auditAuthEmailBoundary } =
    await import("../scripts/auth-email-boundary");
  await auditAuthEmailBoundary(
    provider,
    readFileSync("src/features/online/authCallbackUrl.ts", "utf8"),
  ); // Whole-source inverse check includes unchanged subscription/effect dependencies.
});

test("avatar localization preserves append-only IDs and Turkish names; preference errors remain actionable", async () => {
  const { avatarCatalog } = await import("../src/domain/profile/avatars");
  const { presentPreferenceText } =
    await import("../src/localization/preference-presentation");
  for (const avatar of avatarCatalog) {
    assert.equal(translate("tr", `avatar.${avatar.id}`), avatar.name);
    assert.notEqual(translate("en", `avatar.${avatar.id}`), avatar.name);
  }
  assert.equal(
    presentPreferenceText("en", "Bu ad uygun değil. Başka bir ad seç."),
    "This name is inappropriate. Choose another name.",
  );
  assert.equal(presentPreferenceText("en", ""), "");
  assert.equal(
    translate("en", "sound.decrease", { title: "Effects Volume" }),
    "Decrease Effects Volume",
  );
});

test("localized deletion instructions require explicit confirmation and preserve distinct Apple/password/code explanations", async () => {
  const { deletionConfirmationWord, presentDeletionText } =
    await import("../src/localization/deletion-presentation");
  assert.equal(deletionConfirmationWord("tr"), "SİL");
  assert.equal(deletionConfirmationWord("en"), "DELETE");
  for (const language of ["tr", "en"] as const) {
    const word = deletionConfirmationWord(language);
    for (const invalid of [
      "",
      word.toLowerCase(),
      word + " ",
      word.slice(0, -1),
    ])
      assert.notEqual(invalid, word);
    assert(
      translate(language, "delete.passwordInstruction", { word }).includes(
        word,
      ),
    );
    assert(
      translate(language, "delete.googleInstruction", { word }).includes(word),
    );
    assert(
      translate(language, "delete.appleInstruction", { word }).includes(word),
    );
  }
  assert.match(
    translate("en", "delete.appleInstruction", { word: "DELETE" }),
    /No app password is required/,
  );
  const text =
    "Apple doğrulaması tamamlanmadı veya iptal edildi. Hesabın silinmedi.";
  assert.equal(presentDeletionText("tr", text), text);
  assert.match(presentDeletionText("en", text), /account was not deleted/);
  assert.equal(presentDeletionText("en", ""), "");
});

test("ad privacy guidance translates every existing consent block without changing consent decisions", async () => {
  const { consentBlockMessage } =
    await import("../src/features/ads/consentFlow");
  const { presentAdPrivacyText } =
    await import("../src/localization/ad-privacy-presentation");
  const context = {
    enabled: true,
    loaded: true,
    busy: false,
    playing: false,
    foreground: true,
    path: "/",
  };
  const cases = [
    { enabled: false },
    { loaded: false },
    { busy: true },
    { playing: true },
    { foreground: false },
    { path: "/quiz" },
  ];
  for (const change of cases) {
    const text = consentBlockMessage({ ...context, ...change }, true)!;
    assert.equal(presentAdPrivacyText("tr", text), text);
    assert.notEqual(
      presentAdPrivacyText("en", text),
      translate("en", "ads.error.generic"),
    );
    assert.notEqual(presentAdPrivacyText("en", text), text);
  }
  assert.equal(consentBlockMessage(context, true), null);
  assert.equal(presentAdPrivacyText("en", ""), "");
  assert.match(translate("en", "ads.error.denied"), /without ads/);
  assert.match(translate("en", "ads.privacy.att"), /IDFA is not used/);
});

test("every badge has English presentation without altering IDs, goals, eligibility or Turkish source", async () => {
  const { badgeCatalog } = await import("../src/domain/achievements/catalog");
  const { badgeCopy, localizedBadgeState, localizedBadgeProgress } =
    await import("../src/localization/badge-presentation");
  const { achievements } = await import("../src/domain/achievements/evaluate");
  const { localizedSubjectTitle } =
    await import("../src/localization/subject-presentation");
  const original = JSON.stringify(badgeCatalog);
  for (const b of badgeCatalog) {
    assert.deepEqual(badgeCopy(b, "tr"), {
      title: b.title,
      description: b.description,
    });
    const en = badgeCopy(b, "en");
    assert(en.title && en.description);
    assert.notEqual(en.title, b.title);
  }
  const states = achievements([]);
  for (const badge of states) {
    const state = localizedBadgeState(badge, "en");
    assert(["Earned", "Coming Soon", "Locked"].includes(state.label));
    if (badge.group === "seasonal" && !badge.available)
      assert.equal(
        localizedBadgeProgress(badge, "en"),
        "Progress will start when this set opens.",
      );
  }
  assert.equal(JSON.stringify(badgeCatalog), original);
  assert.equal(
    localizedSubjectTitle("en", "Kur'an ve Dualar"),
    "Qur'an and Supplications",
  );
  assert.equal(
    localizedSubjectTitle("tr", "Kur'an ve Dualar"),
    "Kur'an ve Dualar",
  );
});

test("privacy retains original paragraphs and retention limits with dated language and ranking disclosures", async () => {
  const { createHash } = await import("node:crypto");
  const { privacyMessages } =
    await import("../src/localization/privacy-messages");
  const snapshot = JSON.parse(
    readFileSync(
      "docs/localization-20261129/privacy-source-fingerprints.json",
      "utf8",
    ),
  );
  for (const [key, digest] of Object.entries(snapshot.paragraphSha256)) {
    const k = key as keyof typeof privacyMessages.tr;
    // Keep the original snapshot intact; only the addendum's date changes.
    if (k === "privacy.updated") {
      assert.equal(privacyMessages.tr[k], "Son güncelleme: 30 Aralık 2026");
      assert.equal(privacyMessages.en[k], "Last updated: 30 December 2026");
      continue;
    }
    assert.equal(
      createHash("sha256")
        // Signed-in solo XP now counts in the rankings; one sentence changed.
        .update(
          privacyMessages.tr[k]
            .replace(
              "Hesabına giriş yapmadığın sürece bu ilerleme sunucuya gönderilmez.",
              "Misafir ilerlemesi çevrimiçi sıralamaya otomatik aktarılmaz.",
            )
            .replace(
              "Yarışma ve soru sayacı sırasında kendiliğinden reklam açılmaz; yalnız ipucu almak için ödüllü reklamı sen seçersen reklam açılır ve süre durur.",
              "Yarışma ve soru sayacı sırasında reklam gösterilmez.",
            )
            // Account notifications follow the phone's permission by default.
            .replace(
              "Yalnız hesabına bağlıysan ve telefonunun bildirim izni açıksa cihaz",
              "Yalnız isteğin ve telefon izninle cihaz",
            )
            // iPhone installs are now counted, only after the consent answer.
            .replace(
              /0\.2\.2 sürümünden itibaren, Google izin tercihlerin elverdiğinde,.*izni geri aldığında durur\./,
              "Google Analytics ve Firebase Analytics etkinleştirilmez.",
            )
            // Android counts installs and rounds as well, after the same answer.
            .replace(
              /0\.2\.3 sürümünden itibaren, Google izin tercihlerin elverdiğinde,.*izni geri aldığında durur\./,
              "Google Analytics veya Firebase Analytics açılmaz.",
            ),
        )
        .digest("hex"),
      digest,
    );
    const numbers = (s: string) => s.match(/\d+/g) ?? [];
    assert.deepEqual(
      numbers(privacyMessages.tr[k]),
      numbers(privacyMessages.en[k]),
      `Retention/version drift ${key}`,
    );
  }
  assert.match(privacyMessages.en["privacy.language.body"], /Supabase Auth/);
  assert.match(
    privacyMessages.en["privacy.language.body"],
    /If notifications are available for your account and enabled on your device/,
  );
  assert.match(
    privacyMessages.en["privacy.retention.providers"],
    /not yet been confirmed/,
  );
  assert.match(
    privacyMessages.en["privacy.ads.iosPolicy"],
    /does not mean that all local legal obligations are met/,
  );
  assert.match(
    privacyMessages.tr["privacy.ads.iosPolicy"],
    /yalnız ipucu almak için ödüllü reklamı sen seçersen reklam açılır ve süre durur/,
  );
  assert.match(
    privacyMessages.en["privacy.ads.iosPolicy"],
    /choose a rewarded ad for a hint, and the timer stops/,
  );
  assert.match(
    privacyMessages.en["privacy.ads.iosSdk"],
    /Google Analytics for Firebase is used to count which ad an install came from.*Without permission the measurement never starts/,
  );
  assert.match(
    privacyMessages.en["privacy.ads.androidSdk"],
    /how much the game is played.*quiz answers and score are not sent.*Without permission the measurement does not start/,
  );
  assert.match(
    privacyMessages.en["privacy.deletion.apple"],
    /not asked for an app password/,
  );
});

test("notification settings translations preserve preference kind IDs and do not restart push listeners", async () => {
  const { presentNotificationText } =
    await import("../src/localization/notification-presentation");
  for (const id of ["friends", "invites", "results", "rooms"] as const) {
    assert(translate("en", `notifications.${id}.title`).trim());
    assert(translate("en", `notifications.${id}.detail`).trim());
  }
  assert.equal(
    presentNotificationText(
      "en",
      "Tercihin kaydedilemedi; önceki ayarın korundu.",
    ),
    "Your preference could not be saved; the previous setting was preserved.",
  );
  assert(
    !readFileSync("src/features/notifications/PushProvider.tsx", "utf8")
      .split("const PushController")[0]!
      .includes("useLanguage()"),
    "Language belongs to the existing controller, not its actor-bound ownership/remount key",
  );
  assert(
    !readFileSync(
      "src/features/notifications/usePendingPush.ts",
      "utf8",
    ).includes("useLanguage"),
  );
});

test("localized social notification copy and time preserve invitation permissions and visual metadata", async () => {
  const { notificationCopy, notificationTime, challengeStatus } =
    await import("../src/features/online/notifications");
  const {
    notificationCopyFor,
    localizedNotificationTime,
    localizedChallengeStatus,
    presentSocialText,
  } = await import("../src/localization/social-presentation");
  const now = Date.parse("2026-11-29T10:00:00Z");
  for (const kind of Object.keys(
    notificationCopy,
  ) as (keyof typeof notificationCopy)[]) {
    assert.deepEqual(notificationCopyFor(kind, "tr"), notificationCopy[kind]);
    const en = notificationCopyFor(kind, "en");
    assert.equal(en.icon, notificationCopy[kind].icon);
    assert.equal(en.tone, notificationCopy[kind].tone);
    assert.notEqual(en.title, notificationCopy[kind].title);
  }
  const invite = {
    id: "invite",
    state: "pending" as const,
    incoming: true,
    createdAt: new Date(now - 60000).toISOString(),
    expiresAt: new Date(now + 60000).toISOString(),
    matchId: null,
    matchState: null,
    player: null,
  };
  for (const state of [
    "pending",
    "accepted",
    "declined",
    "cancelled",
    "expired",
  ] as const)
    for (const incoming of [true, false])
      for (const expiresAt of [
        new Date(now + 60000).toISOString(),
        new Date(now).toISOString(),
        "invalid",
      ]) {
        const value = { ...invite, state, incoming, expiresAt };
        const original = challengeStatus(value, now);
        assert.deepEqual(localizedChallengeStatus(value, "tr", now), original);
        const en = localizedChallengeStatus(value, "en", now);
        assert.equal(en.canReply, original.canReply);
        assert.equal(en.canCancel, original.canCancel);
        assert.notEqual(en.title, translate("en", "online.error.generic"));
      }
  for (const offset of [0, 60000, 3600000, 86400000, 10 * 86400000]) {
    const value = new Date(now - offset).toISOString();
    assert.equal(
      localizedNotificationTime(value, "tr", now),
      notificationTime(value, now),
    );
  }
  assert.equal(
    localizedNotificationTime(new Date(now - 300000).toISOString(), "en", now),
    "5 min",
  );
  assert.equal(localizedNotificationTime("invalid", "en", now), "No date");
  assert.equal(
    presentSocialText(
      "en",
      "unexpected provider payload https://example.invalid/?token=private",
    ),
    translate("en", "online.error.generic"),
  );
  assert.equal(presentSocialText("en", ""), "");
});

test("all existing server error codes have unchanged Turkish and safe English presentation", async () => {
  const ts = (await import("typescript")).default;
  const { onlineErrorMessages } =
    await import("../src/localization/online-error-messages");
  const { presentSocialText } =
    await import("../src/localization/social-presentation");
  const source = ts.createSourceFile(
    "client.ts",
    readFileSync("src/features/online/client.ts", "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const codes: string[] = [];
  function visit(node: import("typescript").Node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText(source) === "messages" &&
      node.initializer &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const prop of node.initializer.properties)
        if (
          ts.isPropertyAssignment(prop) &&
          ts.isStringLiteral(prop.initializer)
        ) {
          const code = prop.name.getText(source).replace(/^['"]|['"]$/g, "");
          codes.push(code);
          const key =
            `online.error.${code}` as keyof typeof onlineErrorMessages.tr;
          assert.equal(onlineErrorMessages.tr[key], prop.initializer.text);
          assert(onlineErrorMessages.en[key]);
          assert.equal(
            presentSocialText("en", prop.initializer.text),
            onlineErrorMessages.en[key],
          );
        }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.equal(codes.length, Object.keys(onlineErrorMessages.en).length);
});

test("online lobby presentation covers every stored match state and scope", async () => {
  const ts = (await import("typescript")).default;
  const { presentSocialText } =
    await import("../src/localization/social-presentation");
  const source = ts.createSourceFile(
    "OnlineScreen.tsx",
    readFileSync("src/features/online/OnlineScreen.tsx", "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const names = new Set(["stateLabel", "contentScopeLabel"]);
  const checked = new Set<string>();
  function visit(node: import("typescript").Node) {
    if (
      ts.isVariableDeclaration(node) &&
      names.has(node.name.getText(source)) &&
      node.initializer &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      checked.add(node.name.getText(source));
      for (const property of node.initializer.properties) {
        assert(
          ts.isPropertyAssignment(property) &&
            ts.isStringLiteral(property.initializer),
        );
        const copy = property.initializer.text;
        assert.equal(presentSocialText("tr", copy), copy);
        assert.notEqual(
          presentSocialText("en", copy),
          translate("en", "online.error.generic"),
        );
        assert.notEqual(presentSocialText("en", copy), copy);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.deepEqual([...checked].sort(), [...names].sort());
  assert.equal(
    translate("en", "online.view.start", { slot: "B" }),
    "Start Player B's round",
  );
  assert.equal(
    translate("tr", "online.view.accuracy", { correct: 7, wrong: 3 }),
    "7 doğru · 3 yanlış",
  );
  assert.equal(
    presentSocialText("en", "Yanıt sunucuya kaydedildi ve kilitlendi."),
    "Your answer has been saved and locked on the server.",
  );
});

test("localized result tiers retain canonical percentages, artwork tiers and visual parameters across all scores", async () => {
  const { localizedResultPresentation, localizedPlayerTitle } =
    await import("../src/localization/result-presentation");
  const { resultPresentation } =
    await import("../src/features/results/presentation");
  const { playerTitle } = await import("../src/domain/scoring/progress");
  const numerical = (
    p: Pick<
      ReturnType<typeof resultPresentation>,
      | "tier"
      | "percent"
      | "fraction"
      | "confetti"
      | "accent"
      | "fill"
      | "background"
    >,
  ) => ({
    tier: p.tier,
    percent: p.percent,
    fraction: p.fraction,
    confetti: p.confetti,
    accent: p.accent,
    fill: p.fill,
    background: p.background,
  });
  for (const total of [1, 5, 10, 20, 100]) {
    for (let correct = 0; correct <= total; correct++) {
      const original = resultPresentation(correct, total);
      assert.deepEqual(
        localizedResultPresentation(correct, total, "tr"),
        original,
      );
      const english = localizedResultPresentation(correct, total, "en");
      assert.deepEqual(numerical(english), numerical(original));
      for (const field of ["title", "message", "advice", "label"] as const)
        assert.notEqual(english[field], original[field]);
    }
  }
  for (let level = 1; level <= 100; level++) {
    assert.equal(localizedPlayerTitle(level, "tr"), playerTitle(level));
    assert.notEqual(
      localizedPlayerTitle(level, "en"),
      translate("en", "language.unavailable"),
    );
  }
  assert.throws(() => localizedResultPresentation(11, 10, "en"), RangeError);
  assert.equal(
    translate("en", "result.share.message", {
      app: "Islamic Quiz",
      score: 800,
      correct: 8,
      total: 10,
      time: "1:20",
    }),
    "I scored 800 points in Islamic Quiz! 8/10 correct · 1:20. Test your knowledge, learn and progress!",
  );
});

test("saved-game translation follows the original option order and rejects old banks or unapproved content", async () => {
  const { localizedGameQuestion } =
    await import("../src/localization/questions/game-presentation");
  const { gameQuestion } = await import("../src/content/questions/registry");
  const source = questionsV74.find((q) => q.id === englishTranslations[0]!.id)!;
  const order = source.options.map((o) => o.id).reverse();
  const game = { bankVersion: 74, optionOrders: { [source.id]: order } };
  const before = JSON.stringify(game);
  const turkish = gameQuestion(game, source.id)!;
  assert.deepEqual(localizedGameQuestion(game, source.id, "tr"), turkish);
  const english = localizedGameQuestion(game, source.id, "en")!;
  const translated = localizeQuestion(source, "en", 74, true);
  assert.equal(english.correct, turkish.correct);
  assert.equal(english.id, turkish.id);
  assert.equal(english.version, turkish.version);
  assert.equal(english.source, turkish.source);
  assert.deepEqual(
    english.options,
    order.map((id) => translated.options.find((o) => o.id === id)!.text),
  );
  assert.equal(
    english.options[english.correct],
    translated.options.find((o) => o.id === source.correctOptionId)!.text,
  );
  assert.equal(JSON.stringify(game), before);
  for (const bankVersion of [1, 73, 75])
    assert.throws(
      () =>
        localizedGameQuestion({ ...game, bankVersion }, source.id, "en", true),
      TranslationUnavailable,
    );
  assert.throws(
    () =>
      localizedGameQuestion(
        {
          ...game,
          optionOrders: { [source.id]: ["invalid", ...order.slice(1)] },
        },
        source.id,
        "en",
        true,
      ),
    TranslationUnavailable,
  );
});

test("five ten-question fixture rounds preserve answer indices, records and XP while each round keeps its bound language", async () => {
  const { createSession, answerQuestion, advanceQuestion, finishSession } =
    await import("../src/domain/game/engine");
  const { gameQuestion } = await import("../src/content/questions/registry");
  const { localizedGameQuestion } =
    await import("../src/localization/questions/game-presentation");
  const { progress } = await import("../src/domain/scoring/progress");
  const bindings = createRoundLanguages();
  const originalRecords = [],
    presentedRecords = [];
  for (let round = 0; round < 5; round++) {
    const sources = englishTranslations
      .slice(round * 10, round * 10 + 10)
      .map((row) => questionsV74.find((q) => q.id === row.id)!);
    const base = createSession(
      "mixed",
      undefined,
      1795900000000 + round * 100000,
    );
    // Explicit unit fixture: existing canonical questions, not a production selection override.
    let original: import("../src/domain/game/engine").Session = {
      ...base,
      questionIds: sources.map((q) => q.id),
      optionOrders: Object.fromEntries(
        sources.map((q) => [q.id, q.options.map((o) => o.id).reverse()]),
      ),
    };
    let presented = structuredClone(original);
    const preferred = round % 2 ? "tr" : "en";
    bindings.bind(base.id, preferred);
    for (let index = 0; index < 10; index++) {
      assert.equal(bindings.bind(base.id, index % 2 ? "en" : "tr"), preferred);
      assert.equal(bindings.get(base.id), preferred);
      const before = JSON.stringify(presented);
      const canonical = gameQuestion(original, original.questionIds[index]!)!;
      // Draft permission belongs only to this unit fixture; application calls never enable it.
      const shown = localizedGameQuestion(
        presented,
        presented.questionIds[index]!,
        bindings.get(base.id)!,
        true,
      )!;
      assert.equal(shown.correct, canonical.correct);
      assert.equal(shown.id, canonical.id);
      assert.equal(JSON.stringify(presented), before);
      const option =
        index % 2 ? (canonical.correct + 1) % 4 : canonical.correct;
      const at = base.startedAt + index * 1000 + 100;
      original = answerQuestion(original, option, at);
      presented = answerQuestion(presented, option, at);
      if (index < 9) {
        original = advanceQuestion(original);
        presented = advanceQuestion(presented);
      }
    }
    originalRecords.push(finishSession(original));
    presentedRecords.push(finishSession(presented));
    assert.deepEqual(presentedRecords, originalRecords);
    bindings.forget(base.id);
    assert.equal(bindings.get(base.id), undefined);
  }
  assert.equal(presentedRecords.flatMap((record) => record.answers).length, 50);
  assert.deepEqual(progress(presentedRecords), progress(originalRecords));
  assert.equal(englishReleaseReady, true);
});

test("player safety and username presentation retain report identifiers and authoritative validation", async () => {
  const { reportReasons, reportDetailsError, profileContentError } =
    await import("../src/features/online/safety/rules");
  const { usernameError, searchUsername } =
    await import("../src/features/online/usernames");
  const { presentSocialText } =
    await import("../src/localization/social-presentation");
  assert.deepEqual(
    reportReasons.map((reason) => reason.value),
    ["inappropriate_name", "harassment", "spam", "other"],
  );
  for (const reason of reportReasons) {
    assert.equal(
      translate("tr", `safety.reason.${reason.value}`),
      reason.label,
    );
    assert(translate("en", `safety.reason.${reason.value}`).length > 0);
  }
  for (const value of ["ab", "UPPERCASE", "official", "a bad name", "nazi99"]) {
    const error = usernameError(value);
    assert(error);
    assert.equal(presentSocialText("tr", error), error);
    assert.notEqual(
      presentSocialText("en", error),
      translate("en", "online.error.generic"),
    );
  }
  assert.equal(usernameError("safe_user_42"), null);
  assert.equal(searchUsername(" @Player_42 ".trim()), "player_42");
  assert.equal(reportDetailsError("x".repeat(500)), null);
  for (const details of ["x".repeat(501), "a\u0000b"]) {
    const error = reportDetailsError(details)!;
    assert.equal(presentSocialText("tr", error), error);
    assert.equal(
      presentSocialText("en", error),
      translate("en", "safety.detailsInvalid"),
    );
  }
  const invalid = profileContentError("\u202eevil")!;
  assert.equal(
    presentSocialText("en", invalid),
    translate("en", "socialProfile.nameBlocked"),
  );
  assert.equal(
    presentSocialText("en", "12 oyuncu bulundu."),
    "12 players found.",
  );
});

test("historical-looking IDs translate their current frozen question rather than the topic suggested by their name", () => {
  const translated = (id: string) =>
    localizeQuestion(
      questionsV74.find((q) => q.id === id)!,
      "en",
      74,
      true,
    );
  const children = translated("q45-haldun-umran");
  assert.match(children.question, /An-Nisa 4:75/);
  assert.equal(
    children.options.find((o) => o.id === children.correctOptionId)!.text,
    "Children",
  );
  const recitation = translated("q45-harizmi-eser");
  assert.match(recitation.question, /imalah/);
  assert.equal(
    recitation.options.find((o) => o.id === recitation.correctOptionId)!.text,
    "Kasrah and ya",
  );
  const salih = translated("q50-lut-015");
  assert.match(salih.question, /Salih/);
  assert.equal(
    salih.options.find((o) => o.id === salih.correctOptionId)!.text,
    "By demanding the punishment he warned of",
  );
});

test("shell notices translate presentation without changing domain errors or exposing unknown technical payloads", async () => {
  const { presentShellText } =
    await import("../src/localization/shell-presentation");
  const { shellMessages } = await import("../src/localization/shell-messages");
  for (const key of [
    "shell.storage.read",
    "shell.storage.write",
    "shell.storage.start",
    "shell.inbox.failed",
    "shell.inbox.missing",
  ] as const) {
    const original = shellMessages.tr[key];
    assert.equal(presentShellText("tr", original), original);
    assert.equal(presentShellText("en", original), shellMessages.en[key]);
  }
  assert.equal(presentShellText("en", ""), "");
  assert.equal(
    presentShellText("en", "private technical payload"),
    shellMessages.en["shell.storage.generic"],
  );
  assert.equal(
    presentShellText("en", translate("en", "language.unavailable")),
    translate("en", "language.unavailable"),
  );
});

test("live view translates every canonical topic and level without changing identifiers or ranking rules", async () => {
  const { liveLevels, liveTopics } = await import("../src/domain/live/rules");
  const { learningTopicsV1 } =
    await import("../src/content/questions/learning-topics-v1");
  const { difficultyName } = await import("../src/content/questions/model");
  const { gameStages } = await import("../src/domain/game/stages");
  const { liveLevelTitle, liveTopicTitle, liveBadgeTitle } =
    await import("../src/localization/live-presentation");
  for (const level of liveLevels) {
    const original =
      difficultyName[level as keyof typeof difficultyName] ??
      gameStages.find((s) => s.id === level)?.title;
    assert.equal(liveLevelTitle(level, "tr"), original);
    assert.notEqual(liveLevelTitle(level, "en"), original);
  }
  for (const topic of liveTopics) {
    const original =
      topic === "mixed"
        ? "Karma"
        : learningTopicsV1.find((entry) => entry.id === topic)!.title;
    assert.equal(liveTopicTitle(topic, "tr"), original);
    assert.notEqual(liveTopicTitle(topic, "en"), original);
  }
  assert.equal(liveLevelTitle("unknown-level", "en"), "unknown-level");
  assert.equal(liveTopicTitle("unknown-topic", "en"), "unknown-topic");
  assert.equal(liveBadgeTitle("unknown-badge", "en"), "unknown-badge");
});

test("live transport and sharing notices remain canonical but have safe English display copy", async () => {
  const ts = (await import("typescript")).default;
  const { presentLiveText } =
    await import("../src/localization/live-presentation");
  const { liveMessages } = await import("../src/localization/live-messages");
  let checked = 0;
  for (const file of [
    "src/features/live/useLiveRoom.ts",
    "src/features/live/LiveScreen.tsx",
  ]) {
    const tree = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    function visit(node: import("typescript").Node) {
      if (
        ts.isCallExpression(node) &&
        ["setError", "setConnection", "setNotice"].includes(
          node.expression.getText(tree),
        )
      ) {
        const value = node.arguments[0];
        if (value && ts.isStringLiteral(value) && value.text) {
          assert.equal(presentLiveText("tr", value.text), value.text);
          assert.notEqual(presentLiveText("en", value.text), value.text);
          assert.notEqual(
            presentLiveText("en", value.text),
            translate("en", "online.error.generic"),
          );
          checked++;
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
  assert(checked >= 10);
  assert.equal(presentLiveText("en", ""), "");
  assert.equal(
    presentLiveText("en", "private payload"),
    translate("en", "online.error.generic"),
  );
  const link = "anla-ezberle-quiz://live?code=ABC234";
  assert.equal(
    translate("tr", "live.invite", {
      title: "İslami Quiz",
      code: "ABC234",
      link,
    }),
    `İslami Quiz’de birlikte yarışalım! Oda kodu: ABC234\n${link}`,
  );
  assert(
    translate("en", "live.invite", {
      title: "Islamic Quiz",
      code: "ABC234",
      link,
    }).endsWith(link),
  );
  assert.equal(
    presentLiveText("en", "Canlı bağlantı"),
    liveMessages.en["live.connection.live"],
  );
});

test("async question/review projection requires exact v74 identity and a server-released review", async () => {
  const { localizedMatchQuestion, localizedMatchReview } =
    await import("../src/localization/questions/async-presentation");
  const source = questionsV74.find((q) => q.id === "quran-001")!;
  const question = {
    id: source.id,
    version: source.version,
    prompt: source.question,
    options: [...source.options].reverse(),
  };
  const match: import("../src/features/online/types").OnlineMatch = {
    id: "synthetic-match",
    state: "in_progress",
    revision: 1,
    createdAt: "2026-11-29T00:00:00Z",
    expiresAt: "2026-11-30T00:00:00Z",
    manifestHash: "fixture",
    ruleVersion: 1,
    scope: "bank-v74",
    slot: "a",
    started: true,
    finished: false,
    questions: [question],
    answers: [],
    players: [],
    result: null,
    review: [],
  };
  const before = JSON.stringify(match);
  assert.equal(localizedMatchQuestion(match, question, "tr"), question);
  const presented = localizedMatchQuestion(match, question, "en");
  assert.deepEqual(
    Object.keys(presented).sort(),
    ["id", "version", "prompt", "options"].sort(),
  );
  assert.deepEqual(
    presented.options.map((o) => o.id),
    question.options.map((o) => o.id),
  );
  assert.throws(
    () => localizedMatchReview(match, question, 0, "en", true),
    TranslationUnavailable,
  );
  const revealed = {
    id: source.id,
    version: source.version,
    correctOptionId: source.correctOptionId,
    explanation: source.explanation,
  };
  const completed = {
    ...match,
    state: "completed" as const,
    review: [revealed],
  };
  assert.equal(localizedMatchReview(completed, question, 0, "tr"), revealed);
  assert.equal(
    localizedMatchReview(completed, question, 0, "en", true)!.explanation,
    localizeQuestion(source, "en", 74, true).explanation,
  );
  assert.throws(
    () =>
      localizedMatchReview(
        { ...completed, state: "in_progress" },
        question,
        0,
        "en",
        true,
      ),
    TranslationUnavailable,
  );
  for (const scope of [
    "bank-v73",
    "bank-v72",
    "owner_approved_v13",
    "synthetic_test",
  ] as const)
    assert.throws(
      () => localizedMatchQuestion({ ...match, scope }, question, "en", true),
      TranslationUnavailable,
    );
  assert.throws(
    () =>
      localizedMatchQuestion(
        match,
        { ...question, prompt: "different historical content" },
        "en",
        true,
      ),
    TranslationUnavailable,
  );
  for (const changed of [
    { ...revealed, version: revealed.version + 1 },
    { ...revealed, id: "other-question" },
    { ...revealed, correctOptionId: "wrong-key" },
    { ...revealed, explanation: "different historical explanation" },
  ])
    assert.throws(
      () =>
        localizedMatchReview(
          { ...completed, review: [changed] },
          question,
          0,
          "en",
          true,
        ),
      TranslationUnavailable,
    );
  assert.equal(JSON.stringify(match), before);
});

test("React round-language state retains the active binding across preference renders and resets only for a different round", async () => {
  const React = await import("react");
  const { createRequire } = await import("node:module");
  const require = createRequire(`${process.cwd()}/package.json`);
  const { renderToString } = require("react-dom/server") as {
    renderToString: (element: import("react").ReactNode) => string;
  };
  const { useRoundLanguage } =
    await import("../src/localization/useRoundLanguage");
  const steps: {
    id: string | undefined;
    preferred: "tr" | "en";
    expected: "tr" | "en";
  }[] = [
    { id: undefined, preferred: "tr", expected: "tr" },
    { id: undefined, preferred: "en", expected: "en" },
    { id: "round-a", preferred: "tr", expected: "tr" },
    { id: "round-a", preferred: "en", expected: "tr" },
    { id: "round-b", preferred: "en", expected: "en" },
    { id: "round-b", preferred: "tr", expected: "en" },
    { id: undefined, preferred: "tr", expected: "tr" },
  ];
  function Probe() {
    const [index, setIndex] = React.useState(0);
    const [existingAnswerIds] = React.useState(["o2", "o4"]);
    const step = steps[index]!;
    const language = useRoundLanguage(step.id, step.preferred);
    assert.equal(language, step.expected);
    assert.deepEqual(existingAnswerIds, ["o2", "o4"]);
    if (index < steps.length - 1) setIndex(index + 1);
    return React.createElement("span", null, language);
  }
  assert.equal(renderToString(React.createElement(Probe)), "<span>tr</span>");
});

test("publication requires every known readiness condition and 3000 distinct reviewed release-approved rows", async () => {
  const { default: checks } =
    await import("../src/localization/readiness.json");
  assert(isEnglishPublicationReady(englishTranslations, checks));
  assert(!isEnglishPublicationReady(englishTranslations.slice(1), checks));
  assert(!isEnglishPublicationReady(englishTranslations, {} as typeof checks));
  for (const key of Object.keys(checks) as (keyof typeof checks)[])
    assert(
      !isEnglishPublicationReady(englishTranslations, {
        ...checks,
        [key]: false,
      }),
    );
  const first = englishTranslations[0]!;
  for (const changed of [
    { ...first, reviewStatus: "draft" },
    { ...first, review: { ...first.review, releaseApproved: false } },
    { ...first, review: { ...first.review, contentApproved: false } },
    { ...first, review: { ...first.review, sourceCompared: false } },
    { ...first, id: englishTranslations[1]!.id },
  ])
    assert(
      !isEnglishPublicationReady(
        [changed, ...englishTranslations.slice(1)],
        checks,
      ),
    );
});
