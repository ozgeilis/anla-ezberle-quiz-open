import type { Language } from "../../localization/language";
import type { ChildQuestion } from "../../content/children/model";
/** Show an attribution, not the internal editorial/read-access notes. */
export function childSourceLabel(
  source: ChildQuestion["sources"][number],
  language: Language,
) {
  const verse = source.locator.match(/^Qur'an (\d+:\d+(?:-\d+)?)/)?.[1];
  if (verse) {
    const tafsir = /Ibn Kathir|tafsir/i.test(source.locator);
    return `${language === "tr" ? "Kur'an" : "Qur'an"} ${verse}${
      tafsir
        ? language === "tr"
          ? " (İbn Kesîr tefsiri)"
          : " (Ibn Kathir tafsir)"
        : ""
    }`;
  }
  const hadith = source.locator.match(/^Sahih (al-Bukhari|Muslim) (\d+[a-z]?)/);
  if (hadith) {
    const book =
      language === "tr"
        ? hadith[1] === "Muslim"
          ? "Sahîh-i Müslim"
          : "Sahîh-i Buhârî"
        : `Sahih ${hadith[1]}`;
    return `${book} ${hadith[2]}`;
  }
  if (source.url === "https://haj.gov.sa/tr/Hajj/saai")
    return language === "tr"
      ? "Hac ve Umre Bakanlığı — Sa'y"
      : "Ministry of Hajj and Umrah — Sa'i";
  return source.locator.split(/[;·]/)[0]!.trim();
}
