import assert from "node:assert/strict";
import test from "node:test";
import {
  authEmailLanguageUrl,
  productionAuthEmailBases,
} from "../src/localization/auth-email-language";
import {
  buildAuthEmailTemplates,
  buildDeletionCodeEmail,
} from "../scripts/auth-email-templates";
import { verifyEmailLink } from "../src/features/online/verifyLink";
import { authCallbackKey } from "../src/features/online/authCallbackUrl";
import { readFileSync } from "node:fs";
import { auditAuthEmailBoundary } from "../scripts/auth-email-boundary";

test("the whole Auth provider and callback remain identical after undoing only the email-copy changes", async () => {
  const provider = readFileSync(
    "src/features/online/OnlineProvider.tsx",
    "utf8",
  );
  const callback = readFileSync(
    "src/features/online/authCallbackUrl.ts",
    "utf8",
  );
  await auditAuthEmailBoundary(provider, callback);
  await assert.rejects(
    auditAuthEmailBoundary(
      provider.replace('scope: "local"', 'scope: "global"'),
      callback,
    ),
    /outside email-copy scope/,
  );
});

test("email language changes presentation only, retaining the recovery route and single-use proof", async () => {
  const base = "anla-ezberle-quiz://online/auth?purpose=recovery";
  for (const language of ["tr", "en", "az", "ar"] as const) {
    const url = new URL(authEmailLanguageUrl(base, language));
    assert.equal(url.searchParams.get("purpose"), "recovery");
    assert.equal(url.searchParams.get("email_language"), language);
    assert.equal(url.protocol, "anla-ezberle-quiz:");
    const calls: string[] = [];
    url.searchParams.set("code", "synthetic-single-use-proof");
    const auth = {
      exchangeCodeForSession: async (code: string) => {
        calls.push(code);
        return { error: null };
      },
      setSession: async () => {
        throw Error("wrong proof method");
      },
      verifyOtp: async () => {
        throw Error("wrong proof method");
      },
      getUser: async () => ({
        data: {
          user: { id: "synthetic-user", email_confirmed_at: "2026-11-29" },
        },
        error: null,
      }),
      signOut: async () => undefined,
    };
    assert.deepEqual(await verifyEmailLink(url.toString(), auth), {
      recovery: true,
      userId: "synthetic-user",
    });
    assert.deepEqual(calls, ["synthetic-single-use-proof"]);
    url.searchParams.delete("email_language");
    await verifyEmailLink(url.toString(), auth);
    assert.deepEqual(calls, ["synthetic-single-use-proof"]);
  }
  assert.throws(() => authEmailLanguageUrl(base, "admin" as "en"));
});

test("email copy hints are excluded from duplicate identity while duplicate credentials still differ", () => {
  const proof =
    "https://example.invalid/online/auth?code=synthetic&purpose=recovery";
  assert.equal(
    authCallbackKey(proof),
    authCallbackKey(`${proof}&email_language=en`),
  );
  assert.notEqual(
    authCallbackKey(proof),
    authCallbackKey(`${proof}&code=other`),
  );
});

test("prepared templates retain Supabase's generated confirmation link and do not interpolate account metadata", () => {
  const templates = buildAuthEmailTemplates();
  const subjects = JSON.parse(
    readFileSync("supabase/templates/localization/subjects.json", "utf8"),
  );
  for (const [kind, template] of Object.entries(templates)) {
    assert.equal(
      readFileSync(
        `supabase/templates/localization/${kind}.html`,
        "utf8",
      ).trim(),
      template.html,
    );
    assert.equal(subjects[kind], template.subject);
    assert.equal(
      (template.html.match(/href="\{\{ \.ConfirmationURL \}\}"/g) ?? []).length,
      4,
    );
    assert(!/\.Data|TokenHash|\.Token\b/.test(template.html));
    assert(!/service_role|access_token/.test(template.html));
  }
  assert.throws(() =>
    buildAuthEmailTemplates(["https://example.invalid/online/auth?role=admin"]),
  );
});

test("Azerbaijani accounts get Azerbaijani letters from an allowed address", () => {
  const url = authEmailLanguageUrl(productionAuthEmailBases[0], "az");
  assert.equal(new URL(url).searchParams.get("email_language"), "az");
  const allowed: { urls: string[] } = JSON.parse(
    readFileSync(
      "supabase/templates/localization/redirect-allowlist.json",
      "utf8",
    ),
  );
  for (const base of productionAuthEmailBases)
    for (const language of ["tr", "en", "az", "ar"] as const)
      for (const purpose of ["", "?purpose=recovery"])
        assert(
          allowed.urls.includes(authEmailLanguageUrl(base + purpose, language)),
        );
  for (const { subject, html } of Object.values(buildAuthEmailTemplates())) {
    const own = html.split("{{ else if ")[1]!;
    assert(own.includes(JSON.stringify(url)) && own.includes('lang="az"'));
    assert.match(own, /Keçid yalnız bir dəfə işləyir/);
    assert.doesNotMatch(own, /Bağlantı|şifre |e-posta/i);
    assert.match(subject, /əni yenilə|E-poçtunu təsdiqlə/);
  }
});

test("Arabic letters read from right to left and hold no other language", () => {
  const url = authEmailLanguageUrl(productionAuthEmailBases[0], "ar");
  for (const { subject, html } of Object.values(buildAuthEmailTemplates())) {
    const own = html.split("{{ else if ")[2]!.split("{{ else }}")[0]!;
    assert(own.includes(JSON.stringify(url)));
    assert(
      own.includes('lang="ar" dir="rtl"') && own.includes('<td dir="rtl"'),
    );
    assert.match(own, /يعمل هذا الرابط مرة واحدة/);
    assert.doesNotMatch(own, /Bağlantı|Keçid|password/i);
    assert.match(subject, /أكّد بريدك|كلمة مرور جديدة/);
    assert(subject.length <= 255);
  }
});

test("the one-time deletion code letter is readable in all four languages", () => {
  // The server does not know the reader's language here, so one letter has all.
  const html = readFileSync(
    "supabase/templates/google-reauth-otp.candidate.html",
    "utf8",
  );
  assert.equal(html.split("{{ .Token }}").length, 2);
  assert.equal(html.split("{{ .ConfirmationURL }}").length, 2);
  for (const language of ["tr", "az", "en", "ar"])
    assert(html.includes(`<p lang="${language}"`), language);
  assert.equal(html.trim(), buildDeletionCodeEmail());
});
