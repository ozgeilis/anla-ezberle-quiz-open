import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { format } from "prettier";
import boundary from "../docs/localization-20261129/auth-email-boundary.json";

/** Undo only the declared email-copy changes, then compare the entire source. */
export async function auditAuthEmailBoundary(
  provider: string,
  callback: string,
) {
  const originalProvider = provider
    .replace(
      'import { useLanguage } from "../../localization/LanguageProvider";\n',
      "",
    )
    .replace(
      'import { authEmailLanguageUrl } from "../../localization/auth-email-language";\n',
      "",
    )
    .replace("  const { language } = useLanguage();\n", "");
  let wrappers = 0;
  const restoredProvider = originalProvider.replace(
    /authEmailLanguageUrl\((authRedirectUrl\((?:"recovery")?\)), language\)/g,
    (_match, redirect: string) => {
      wrappers++;
      return redirect;
    },
  ).replace(/options:\s*\{\s*emailRedirectTo: authRedirectUrl\(\),?\s*\}/g, "options: { emailRedirectTo: authRedirectUrl() }");
  assert.equal(wrappers, 3, "Expected only signup, resend and recovery hints");
  const restoredCallback = callback
    .replace(
      'import { AUTH_EMAIL_LANGUAGE_PARAM } from "../../localization/auth-email-language";\n',
      "",
    )
    .replace(
      "    // Copy-only hint can disappear when the native router reconstructs an intent.\n    // It must not cause the same one-time code to be exchanged twice.\n    url.searchParams.delete(AUTH_EMAIL_LANGUAGE_PARAM);\n",
      "",
    );
  for (const [name, source] of [
    ["provider", restoredProvider],
    ["callback", restoredCallback],
  ] as const) {
    const normalized = await format(source, { parser: "typescript" });
    assert.equal(
      createHash("sha256").update(normalized).digest("hex"),
      boundary.originalFormattedSha256[name],
      `Auth behaviour changed outside email-copy scope: ${name}`,
    );
  }
}
