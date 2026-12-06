import type { Language } from "../../localization/language";
import type { ChildQuestion } from "../../content/children/model";
const encyclopediaTitles: Record<string, Record<Language, string>> = {
  "https://islamansiklopedisi.org.tr/bakara-suresi": {
    tr: "Bakara Sûresi",
    en: "Surah Al-Baqarah",
  },
  "https://islamansiklopedisi.org.tr/besmele": {
    tr: "Besmele",
    en: "Basmalah",
  },
  "https://islamansiklopedisi.org.tr/enes-b-malik": {
    tr: "Enes bin Malik",
    en: "Anas ibn Malik",
  },
  "https://islamansiklopedisi.org.tr/ensar": { tr: "Ensar", en: "Ansar" },
  "https://islamansiklopedisi.org.tr/farz": { tr: "Farz", en: "Fard" },
  "https://islamansiklopedisi.org.tr/fecir": { tr: "Fecir", en: "Dawn" },
  "https://islamansiklopedisi.org.tr/gusul": { tr: "Gusül", en: "Ghusl" },
  "https://islamansiklopedisi.org.tr/hamd": { tr: "Hamd", en: "Praise" },
  "https://islamansiklopedisi.org.tr/haram": { tr: "Haram", en: "Haram" },
  "https://islamansiklopedisi.org.tr/helal": { tr: "Helâl", en: "Halal" },
  "https://islamansiklopedisi.org.tr/hicret": { tr: "Hicret", en: "Hijrah" },
  "https://islamansiklopedisi.org.tr/infak": { tr: "İnfak", en: "Infaq" },
  "https://islamansiklopedisi.org.tr/kelime-i-sehadet": {
    tr: "Kelime-i Şehadet",
    en: "Shahadah",
  },
  "https://islamansiklopedisi.org.tr/kelime-i-tevhid": {
    tr: "Kelime-i Tevhid",
    en: "Declaration of Tawhid",
  },
  "https://islamansiklopedisi.org.tr/kevser-suresi": {
    tr: "Kevser Sûresi",
    en: "Surah Al-Kawthar",
  },
  "https://islamansiklopedisi.org.tr/kureys-suresi": {
    tr: "Kureyş Sûresi",
    en: "Surah Quraysh",
  },
  "https://islamansiklopedisi.org.tr/leyl-suresi": {
    tr: "Leyl Sûresi",
    en: "Surah Al-Layl",
  },
  "https://islamansiklopedisi.org.tr/meal": {
    tr: "Meal",
    en: "Translation of Meanings",
  },
  "https://islamansiklopedisi.org.tr/mescid-i-kuba": {
    tr: "Mescid-i Kubâ",
    en: "Masjid Quba",
  },
  "https://islamansiklopedisi.org.tr/mukabele--kuran": {
    tr: "Mukabele",
    en: "Muqabalah",
  },
  "https://islamansiklopedisi.org.tr/namaz": { tr: "Namaz", en: "Salah" },
  "https://islamansiklopedisi.org.tr/nasr-suresi": {
    tr: "Nasr Sûresi",
    en: "Surah An-Nasr",
  },
  "https://islamansiklopedisi.org.tr/oruc": { tr: "Oruç", en: "Fasting" },
  "https://islamansiklopedisi.org.tr/sems-suresi": {
    tr: "Şems Sûresi",
    en: "Surah Ash-Shams",
  },
  "https://islamansiklopedisi.org.tr/sevval": { tr: "Şevval", en: "Shawwal" },
  "https://islamansiklopedisi.org.tr/sunnet--peygamber": {
    tr: "Sünnet",
    en: "Sunnah",
  },
  "https://islamansiklopedisi.org.tr/taharet": { tr: "Taharet", en: "Taharah" },
  "https://islamansiklopedisi.org.tr/tefsir": { tr: "Tefsir", en: "Tafsir" },
  "https://islamansiklopedisi.org.tr/vakif": { tr: "Vakıf", en: "Waqf" },

  "https://islamansiklopedisi.org.tr/muezzin": { tr: "Müezzin", en: "Muezzin" },
  "https://islamansiklopedisi.org.tr/minber": { tr: "Minber", en: "Minbar" },
  "https://islamansiklopedisi.org.tr/hutbe": { tr: "Hutbe", en: "Khutbah" },
  "https://islamansiklopedisi.org.tr/nafile": {
    tr: "Nafile İbadet",
    en: "Voluntary Worship",
  },
  "https://islamansiklopedisi.org.tr/umre": { tr: "Umre", en: "Umrah" },
  "https://islamansiklopedisi.org.tr/zemzem": { tr: "Zemzem", en: "Zamzam" },
  "https://islamansiklopedisi.org.tr/vakfe": { tr: "Vakfe", en: "Wuquf" },
  "https://islamansiklopedisi.org.tr/fatima": { tr: "Fâtıma", en: "Fatimah" },
  "https://islamansiklopedisi.org.tr/hasan": { tr: "Hasan", en: "Hasan" },
  "https://islamansiklopedisi.org.tr/huseyin": { tr: "Hüseyin", en: "Husayn" },
  "https://islamansiklopedisi.org.tr/ebu-talib": {
    tr: "Ebû Talib",
    en: "Abu Talib",
  },
  "https://islamansiklopedisi.org.tr/mescid-i-nebevi": {
    tr: "Mescid-i Nebevî",
    en: "The Prophet's Mosque",
  },
  "https://islamansiklopedisi.org.tr/ayet": { tr: "Ayet", en: "Ayah" },
  "https://islamansiklopedisi.org.tr/mushaf": { tr: "Mushaf", en: "Mushaf" },
  "https://islamansiklopedisi.org.tr/hafiz--kuran": {
    tr: "Hafız",
    en: "Hafiz",
  },
  "https://islamansiklopedisi.org.tr/hatim--kuran": {
    tr: "Hatim",
    en: "Khatm",
  },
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
const healthSourceTitles: Record<string, Record<Language, string>> = {
  "https://www.cdc.gov/hygiene/about/coughing-and-sneezing.html": {
    tr: "Öksürme ve Hapşırma",
    en: "Coughing and Sneezing",
  },
  "https://www.cdc.gov/clean-hands/about/index.html": {
    tr: "El Yıkama",
    en: "Handwashing",
  },
  "https://www.cdc.gov/oral-health/about/index.html": {
    tr: "Ağız Sağlığı",
    en: "Oral Health",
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
  const healthTitle = healthSourceTitles[source.url]?.[language];
  if (healthTitle) return `CDC — ${healthTitle}`;
  if (
    source.url ===
    "https://www.unicef.org/parenting/health/how-to-teach-your-kids-handwashing"
  )
    return language === "tr"
      ? "UNICEF — Çocuklarda El Yıkama"
      : "UNICEF — Handwashing for Children";
  if (source.url === "https://haj.gov.sa/tr/Hajj/saai")
    return language === "tr"
      ? "Hac ve Umre Bakanlığı — Sa'y"
      : "Ministry of Hajj and Umrah — Sa'i";
  return source.locator.split(/[;·]/)[0]!.trim();
}
