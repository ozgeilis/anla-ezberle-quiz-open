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
  const urls = (language: "en" | "az") =>
    bases.flatMap((base) => {
      const url = new URL(base);
      if (url.search || url.hash || url.username || url.password)
        throw Error(
          "Email callback base must not contain credentials or parameters",
        );
      const recovery = new URL(base);
      recovery.searchParams.set("purpose", "recovery");
      return [
        authEmailLanguageUrl(base, language),
        authEmailLanguageUrl(recovery.toString(), language),
      ];
    });
  const sentTo = (language: "en" | "az") =>
    `or ${urls(language)
      .map((url) => `(eq .RedirectTo ${JSON.stringify(url)})`)
      .join(" ")}`;
  const localized = (
    kind: "confirmation" | "recovery",
    part: "subject" | "html",
  ) =>
    `{{ if ${sentTo("en")} }}${copy.en[kind][part]}{{ else if ${sentTo("az")} }}${copy.az[kind][part]}{{ else }}${copy.tr[kind][part]}{{ end }}`;
  return {
    confirmation: {
      subject: localized("confirmation", "subject"),
      html: localized("confirmation", "html"),
    },
    recovery: {
      subject: localized("recovery", "subject"),
      html: localized("recovery", "html"),
    },
  };
}
