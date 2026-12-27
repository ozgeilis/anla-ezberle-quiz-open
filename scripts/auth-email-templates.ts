import copy from "../docs/localization-20261129/email-templates.draft.json";
import { actionGradients, brandColors } from "../src/theme/palette";
import {
  authEmailLanguageUrl,
  productionAuthEmailBases,
} from "../src/localization/auth-email-language";

type Language = "tr" | "en" | "az" | "ar";
const direction = (language: string) => (language === "ar" ? "rtl" : "ltr");
type Kind = "confirmation" | "recovery";

/** One card in the app's colours; tables and inline styles for mail programs. */
export function emailCard(language: string, brand: string, rows: string) {
  return `<!doctype html>
<html lang="${language}" dir="${direction(language)}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light only" />
    <title>${brand}</title>
  </head>
  <body style="margin: 0; padding: 0; background: ${brandColors.lightBg}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${brandColors.lightBg}">
      <tr>
        <td align="center" style="padding: 24px 16px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${brandColors.surface}" style="max-width: 520px; border: 1px solid ${brandColors.divider}; border-radius: 20px; border-collapse: separate; overflow: hidden; font-family: Arial, sans-serif; color: ${brandColors.text}">
            <tr>
              <td align="center" bgcolor="${brandColors.deepGreen}" style="padding: 26px 24px; background: linear-gradient(135deg, ${actionGradients.teal[0]}, ${actionGradients.teal[1]}); border-bottom: 4px solid ${brandColors.gold}; border-radius: 19px 19px 0 0; color: #ffffff; font-size: 26px; font-weight: bold">${brand}</td>
            </tr>
            <tr>
              <td dir="${direction(language)}" style="padding: 28px 24px; font-size: 16px; line-height: 1.6">
${rows}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
export const emailButton = (label: string) =>
  `                <table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin: 24px auto">
                  <tr>
                    <td align="center" bgcolor="${brandColors.deepGreen}" style="border-radius: 14px"><a href="{{ .ConfirmationURL }}" style="display: inline-block; padding: 15px 28px; color: #ffffff; font-size: 17px; font-weight: bold; text-decoration: none">${label}</a></td>
                  </tr>
                </table>`;
const small = `margin: 0 0 8px; color: ${brandColors.textMuted}; font-size: 14px`;
function letter(language: Language, kind: Kind) {
  const text = copy[language][kind];
  return emailCard(
    language,
    copy[language].brand,
    `                <h1 style="margin: 0 0 12px; color: ${brandColors.dark}; font-size: 24px; line-height: 1.3">${text.title}</h1>
                <p style="margin: 0">${text.body}</p>
${emailButton(text.action)}
                <p style="${small}">${text.expiry}</p>
                <p style="${small}">${text.ignore}</p>`,
  );
}
/** The server does not know the reader's language here, so one letter has all. */
export function buildDeletionCodeEmail() {
  const lines = {
    tr: "Hesap silme işlemini doğrulamak için bu tek kullanımlık kodu beş dakika içinde uygulamaya yaz. Kodu kimseyle paylaşma. Bu işlemi sen başlatmadıysan bu e-postayı yok say.",
    az: "Hesabın silinməsini təsdiqləmək üçün bu birdəfəlik kodu beş dəqiqə ərzində tətbiqə yaz. Kodu heç kimlə bölüşmə. Bu əməliyyatı sən başlatmamısansa, bu məktuba əhəmiyyət vermə.",
    en: "To confirm deleting your account, enter this one-time code in the app within five minutes. Do not share the code with anyone. If you did not start this, ignore this email.",
    ar: "لتأكيد حذف حسابك، اكتب هذا الرمز في التطبيق خلال خمس دقائق. يعمل الرمز مرة واحدة فقط. لا تشارك الرمز مع أحد. إذا لم تبدأ هذا الطلب فتجاهل هذه الرسالة.",
  };
  return emailCard(
    "tr",
    copy.tr.brand,
    `                <p style="margin: 0 0 20px; padding: 16px; background: #FFEFC4; border: 2px solid ${brandColors.gold}; border-radius: 14px; color: ${brandColors.dark}; font-size: 30px; font-weight: bold; letter-spacing: 6px; text-align: center">{{ .Token }}</p>
${Object.entries(lines)
  .map(
    ([language, text]) =>
      `                <p lang="${language}" dir="${direction(language)}" style="margin: 0 0 14px">${text}</p>`,
  )
  .join("\n")}
                <p style="${small}"><a href="{{ .ConfirmationURL }}" style="color: ${brandColors.deepGreen}">Güvenli giriş · Təhlükəsiz giriş · Secure sign-in · دخول آمن</a></p>`,
  );
}

/**
 * The dashboard refuses subjects over 255 characters, too few for the full
 * addresses. Padded to one width, every callback address ends with its
 * two-letter language; anything else keeps the Turkish subject.
 */
const SUBJECT_LIMIT = 255;
const ADDRESS_WIDTH = 99;
function subjectFor(kind: Kind, bases: readonly string[]) {
  for (const base of bases) {
    const url = new URL(base);
    url.searchParams.set("purpose", "recovery");
    if (authEmailLanguageUrl(url.toString(), "ar").length > ADDRESS_WIDTH)
      throw Error("Email callback base is too long");
  }
  const [tr, en, az, ar] = (["tr", "en", "az", "ar"] as const).map((l) =>
    copy[l][kind].subject.replace(/^.* — /, ""),
  );
  const subject = `{{$l:=slice (printf "%${ADDRESS_WIDTH}s" .RedirectTo) ${ADDRESS_WIDTH - 2}}}İslami Quiz — {{if eq $l "en"}}${en}{{else if eq $l "az"}}${az}{{else if eq $l "ar"}}${ar}{{else}}${tr}{{end}}`;
  if (subject.length > SUBJECT_LIMIT) throw Error("Email subject is too long");
  return subject;
}

/** Uses only Go built-ins supported by Supabase Auth. No user metadata writes. */
export function buildAuthEmailTemplates(
  bases: readonly string[] = productionAuthEmailBases,
) {
  if (!bases.length) throw Error("Approved email callback bases required");
  const urls = (language: Exclude<Language, "tr">) =>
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
  const sentTo = (language: Exclude<Language, "tr">) =>
    `or ${urls(language)
      .map((url) => `(eq .RedirectTo ${JSON.stringify(url)})`)
      .join(" ")}`;
  const localized = (draw: (language: Language) => string) =>
    `{{ if ${sentTo("en")} }}${draw("en")}{{ else if ${sentTo("az")} }}${draw("az")}{{ else if ${sentTo("ar")} }}${draw("ar")}{{ else }}${draw("tr")}{{ end }}`;
  return {
    confirmation: {
      subject: subjectFor("confirmation", bases),
      html: localized((l) => letter(l, "confirmation")),
    },
    recovery: {
      subject: subjectFor("recovery", bases),
      html: localized((l) => letter(l, "recovery")),
    },
  };
}
