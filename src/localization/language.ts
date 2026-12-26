export type Language = "tr" | "en" | "az" | "ar";
export const LANGUAGE_STORAGE_KEY = "islami-quiz-language-v1";
/**
 * Arabic is offered only in builds that ask for it. Until every question and
 * screen is translated and reviewed, Arabic phones keep getting English.
 */
export const arabicEnabled = process.env.EXPO_PUBLIC_ARABIC === "preview";
export const languages: readonly Language[] = arabicEnabled
  ? ["tr", "en", "az", "ar"]
  : ["tr", "en", "az"];

export function isLanguage(value: unknown): value is Language {
  return languages.some((language) => language === value);
}
/** First preferred language, never region, IP address or geolocation. */
export function deviceLanguage(
  preferredLanguages: readonly string[],
): Language {
  const code = preferredLanguages[0]?.split(/[-_]/)[0]?.toLowerCase();
  return code !== "en" && isLanguage(code) ? code : "en";
}
export function resolveLanguage(saved: unknown, preferred: readonly string[]) {
  return isLanguage(saved) ? saved : deviceLanguage(preferred);
}
export const isRightToLeft = (language: Language) => language === "ar";
export const formatLocale: Record<Language, string> = {
  tr: "tr-TR",
  en: "en-GB",
  az: "az-Latn-AZ",
  // Western digits, matching the numbers inside questions and puzzles.
  ar: "ar-u-nu-latn",
};
/**
 * Servers and e-mails exist in Turkish and English only; an Azerbaijani
 * reader follows Turkish far more easily.
 */
export const serverLanguage = (language: Language): "tr" | "en" =>
  language === "tr" || language === "az" ? "tr" : "en";
/** Push notifications are also written in Azerbaijani. */
export type PushLanguage = "tr" | "en" | "az";
export const pushLanguage = (language: Language): PushLanguage =>
  language === "az" ? "az" : serverLanguage(language);
