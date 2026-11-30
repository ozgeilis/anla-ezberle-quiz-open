import copy from "../docs/localization-20261129/email-templates.draft.json";
import {
  authEmailLanguageUrl,
  productionAuthEmailBases,
} from "../src/localization/auth-email-language";

/** Uses only Go built-ins supported by Supabase Auth. No user metadata writes. */
export function buildAuthEmailTemplates(
  bases: readonly string[] = productionAuthEmailBases,
) {
  if (!bases.length) throw Error("Approved email callback bases required");
  const englishUrls = bases.flatMap((base) => {
    const url = new URL(base);
    if (url.search || url.hash || url.username || url.password)
      throw Error(
        "Email callback base must not contain credentials or parameters",
      );
    const recovery = new URL(base);
    recovery.searchParams.set("purpose", "recovery");
    return [
      authEmailLanguageUrl(base, "en"),
      authEmailLanguageUrl(recovery.toString(), "en"),
    ];
  });
  const condition = `or ${englishUrls.map((url) => `(eq .RedirectTo ${JSON.stringify(url)})`).join(" ")}`;
  const localized = (english: string, turkish: string) =>
    `{{ if ${condition} }}${english}{{ else }}${turkish}{{ end }}`;
  return {
    confirmation: {
      subject: localized(
        copy.en.confirmation.subject,
        copy.tr.confirmation.subject,
      ),
      html: localized(copy.en.confirmation.html, copy.tr.confirmation.html),
    },
    recovery: {
      subject: localized(copy.en.recovery.subject, copy.tr.recovery.subject),
      html: localized(copy.en.recovery.html, copy.tr.recovery.html),
    },
  };
}
