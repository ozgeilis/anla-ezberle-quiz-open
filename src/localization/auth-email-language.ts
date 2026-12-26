import { isLanguage, messageLanguage, type Language } from "./language";

export const AUTH_EMAIL_LANGUAGE_PARAM = "email_language";

/** Presentation hint only: never an identity, role, redirect or token decision. */
export function authEmailLanguageUrl(base: string, language: Language) {
  if (!isLanguage(language)) throw Error("Unsupported email language");
  const url = new URL(base);
  url.searchParams.set(AUTH_EMAIL_LANGUAGE_PARAM, messageLanguage(language));
  return url.toString();
}

export const productionAuthEmailBases = [
  "anla-ezberle-quiz://online/auth",
  "https://islami-quiz.vercel.app/online/auth",
  // The first web address stays open for installed apps and saved links.
  "https://anla-ezberle-quiz.vercel.app/online/auth",
] as const;
