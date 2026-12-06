import type { Language } from "../../localization/language";
import type { ChildQuestion } from "../../content/children/model";
const encyclopediaTitles: Record<string, Record<Language, string>> = {
  "https://islamansiklopedisi.org.tr/kiyam": { tr: "Kıyam", en: "Qiyam" },
  "https://islamansiklopedisi.org.tr/tekbir": { tr: "Tekbir", en: "Takbir" },
  "https://islamansiklopedisi.org.tr/muhammed": {
    tr: "Muhammed (Hayatı)",
    en: "Muhammad (Life)",
  },
  "https://islamansiklopedisi.org.tr/sure": { tr: "Sûre", en: "Surah" },
  "https://islamansiklopedisi.org.tr/fatiha-suresi": {
    tr: "Fâtiha Sûresi",
    en: "Surah Al-Fatihah",
  },
  "https://islamansiklopedisi.org.tr/nas-suresi": {
    tr: "Nâs Sûresi",
    en: "Surah An-Nas",
  },
  "https://islamansiklopedisi.org.tr/musa--peygamber": {
    tr: "Mûsâ",
    en: "Musa",
  },
  "https://islamansiklopedisi.org.tr/rekat": { tr: "Rekât", en: "Rakah" },
  "https://islamansiklopedisi.org.tr/ikamet--kamet": {
    tr: "Kamet",
    en: "Iqamah",
  },
  "https://islamansiklopedisi.org.tr/mihrap": { tr: "Mihrap", en: "Mihrab" },
  "https://islamansiklopedisi.org.tr/ramazan": { tr: "Ramazan", en: "Ramadan" },
  "https://islamansiklopedisi.org.tr/bayram": { tr: "Bayram", en: "Eid" },
  "https://islamansiklopedisi.org.tr/teravih": { tr: "Teravih", en: "Tarawih" },
  "https://islamansiklopedisi.org.tr/ihram": { tr: "İhram", en: "Ihram" },
  "https://islamansiklopedisi.org.tr/necm-suresi": {
    tr: "Necm Sûresi",
    en: "Surah An-Najm",
  },
};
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
  const tirmidhi = source.locator.match(/^Jami' at-Tirmidhi (\d+)/);
  if (tirmidhi)
    return `${language === "tr" ? "Tirmizî" : "Jami' at-Tirmidhi"} ${tirmidhi[1]}`;
  const abuDawud = source.locator.match(/^Sunan Abi Dawud (\d+)/);
  if (abuDawud)
    return `${language === "tr" ? "Ebû Dâvûd" : "Sunan Abi Dawud"} ${abuDawud[1]}`;
  const encyclopediaTitle = encyclopediaTitles[source.url]?.[language];
  if (encyclopediaTitle)
    return `${language === "tr" ? "TDV İslâm Ansiklopedisi" : "TDV Encyclopaedia"} — ${encyclopediaTitle}`;
  if (source.url === "https://haj.gov.sa/tr/Hajj/saai")
    return language === "tr"
      ? "Hac ve Umre Bakanlığı — Sa'y"
      : "Ministry of Hajj and Umrah — Sa'i";
  return source.locator.split(/[;·]/)[0]!.trim();
}
