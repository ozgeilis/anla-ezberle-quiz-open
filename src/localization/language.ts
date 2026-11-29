export type Language = "tr" | "en";
export const LANGUAGE_STORAGE_KEY = "islami-quiz-language-v1";

export function isLanguage(value: unknown): value is Language {
  return value === "tr" || value === "en";
}
/** First preferred language, never region, IP address or geolocation. */
export function deviceLanguage(
  preferredLanguages: readonly string[],
): Language {
  return preferredLanguages[0]?.split(/[-_]/)[0]?.toLowerCase() === "tr"
    ? "tr"
    : "en";
}
export function resolveLanguage(saved: unknown, preferred: readonly string[]) {
  return isLanguage(saved) ? saved : deviceLanguage(preferred);
}
export const formatLocale: Record<Language, string> = {
  tr: "tr-TR",
  en: "en-GB",
};
