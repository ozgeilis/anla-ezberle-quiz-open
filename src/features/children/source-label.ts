import type { Language } from "../../localization/language";
import type { ChildQuestion } from "../../content/children/model";
const encyclopediaTitles: Record<string, Record<Language, string>> = {
  "https://islamansiklopedisi.org.tr/ay": { tr: "Ay", en: "The Moon" },
  "https://islamansiklopedisi.org.tr/hac": { tr: "Hac", en: "Hajj" },
  "https://islamansiklopedisi.org.tr/mina": { tr: "Mina", en: "Mina" },
  "https://islamansiklopedisi.org.tr/abbas--sahabi": {
    tr: "Abbas",
    en: "Abbas",
  },
  "https://islamansiklopedisi.org.tr/ali": { tr: "Ali", en: "Ali" },
  "https://islamansiklopedisi.org.tr/cemaat--namaz": {
    tr: "Namazda Cemaat",
    en: "Congregation in Salah",
  },
  "https://islamansiklopedisi.org.tr/duhan-suresi": {
    tr: "Duhân Sûresi",
    en: "Surah Ad-Dukhan",
  },
  "https://islamansiklopedisi.org.tr/ebu-eyyub-el-ensari": {
    tr: "Ebû Eyyûb el-Ensârî",
    en: "Abu Ayyub al-Ansari",
  },
  "https://islamansiklopedisi.org.tr/evvel": {
    tr: "Evvel ve Âhir",
    en: "Al-Awwal and Al-Akhir",
  },
  "https://islamansiklopedisi.org.tr/furkan-suresi": {
    tr: "Furkān Sûresi",
    en: "Surah Al-Furqan",
  },
  "https://islamansiklopedisi.org.tr/hacerulesved": {
    tr: "Hacerülesved",
    en: "The Black Stone",
  },
  "https://islamansiklopedisi.org.tr/hadid-suresi": {
    tr: "Hadîd Sûresi",
    en: "Surah Al-Hadid",
  },
  "https://islamansiklopedisi.org.tr/hamza": { tr: "Hamza", en: "Hamza" },
  "https://islamansiklopedisi.org.tr/hatice": { tr: "Hatice", en: "Khadijah" },
  "https://islamansiklopedisi.org.tr/hucurat-suresi": {
    tr: "Hucurât Sûresi",
    en: "Surah Al-Hujurat",
  },
  "https://islamansiklopedisi.org.tr/istibra-ve-istinca": {
    tr: "İstibrâ ve İstincâ",
    en: "Istibra and Istinja",
  },
  "https://islamansiklopedisi.org.tr/kanaat": {
    tr: "Kanaat",
    en: "Contentment",
  },
  "https://islamansiklopedisi.org.tr/kehf-suresi": {
    tr: "Kehf Sûresi",
    en: "Surah Al-Kahf",
  },
  "https://islamansiklopedisi.org.tr/kuddus": { tr: "Kuddûs", en: "Al-Quddus" },
  "https://islamansiklopedisi.org.tr/latif": { tr: "Latîf", en: "Al-Latif" },
  "https://islamansiklopedisi.org.tr/mikat": { tr: "Mikat", en: "Miqat" },
  "https://islamansiklopedisi.org.tr/minare": { tr: "Minare", en: "Minaret" },
  "https://islamansiklopedisi.org.tr/muharrem--ay": {
    tr: "Muharrem",
    en: "Muharram",
  },
  "https://islamansiklopedisi.org.tr/mulk-suresi": {
    tr: "Mülk Sûresi",
    en: "Surah Al-Mulk",
  },
  "https://islamansiklopedisi.org.tr/nebe-suresi": {
    tr: "Nebe Sûresi",
    en: "Surah An-Naba",
  },
  "https://islamansiklopedisi.org.tr/neml-suresi": {
    tr: "Neml Sûresi",
    en: "Surah An-Naml",
  },
  "https://islamansiklopedisi.org.tr/nisab": { tr: "Nisab", en: "Nisab" },
  "https://islamansiklopedisi.org.tr/rad-suresi": {
    tr: "Ra‘d Sûresi",
    en: "Surah Ar-Ra'd",
  },
  "https://islamansiklopedisi.org.tr/saban": { tr: "Şaban", en: "Shaban" },
  "https://islamansiklopedisi.org.tr/sahabe": {
    tr: "Sahâbe",
    en: "The Companions",
  },
  "https://islamansiklopedisi.org.tr/say": { tr: "Sa‘y", en: "Sa'i" },
  "https://islamansiklopedisi.org.tr/siyer-ve-megazi": {
    tr: "Siyer ve Megāzî",
    en: "Sirah and Maghazi",
  },
  "https://islamansiklopedisi.org.tr/takvim": { tr: "Takvim", en: "Calendars" },
  "https://islamansiklopedisi.org.tr/tavaf": { tr: "Tavaf", en: "Tawaf" },
  "https://islamansiklopedisi.org.tr/veda-hacci": {
    tr: "Vedâ Haccı",
    en: "The Farewell Hajj",
  },
  "https://islamansiklopedisi.org.tr/zekat": { tr: "Zekât", en: "Zakat" },
  "https://islamansiklopedisi.org.tr/zilhicce": {
    tr: "Zilhicce",
    en: "Dhul-Hijjah",
  },
  "https://islamansiklopedisi.org.tr/zilkade": {
    tr: "Zilkade",
    en: "Dhul-Qadah",
  },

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
  "https://islamansiklopedisi.org.tr/ahid": {
    tr: "Ahid ve Ahde Vefa",
    en: "Covenants and Faithfulness",
  },
  "https://islamansiklopedisi.org.tr/ala-suresi": {
    tr: "A‘lâ Sûresi",
    en: "Surah Al-Ala",
  },
  "https://islamansiklopedisi.org.tr/alak-suresi": {
    tr: "Alak Sûresi",
    en: "Surah Al-Alaq",
  },
  "https://islamansiklopedisi.org.tr/asr-suresi": {
    tr: "Asr Sûresi",
    en: "Surah Al-Asr",
  },
  "https://islamansiklopedisi.org.tr/asura": { tr: "Âşûrâ", en: "Ashura" },
  "https://islamansiklopedisi.org.tr/ayetul-kursi": {
    tr: "Âyetü’l-Kürsî",
    en: "Ayat al-Kursi",
  },
  "https://islamansiklopedisi.org.tr/beled-suresi": {
    tr: "Beled Sûresi",
    en: "Surah Al-Balad",
  },
  "https://islamansiklopedisi.org.tr/darulerkam": {
    tr: "Dârülerkam",
    en: "Dar al-Arqam",
  },
  "https://islamansiklopedisi.org.tr/hafsa": { tr: "Hafsa", en: "Hafsa" },
  "https://islamansiklopedisi.org.tr/haset": {
    tr: "Haset ve Gıpta",
    en: "Envy and Positive Emulation",
  },
  "https://islamansiklopedisi.org.tr/iman": { tr: "İman", en: "Faith" },
  "https://islamansiklopedisi.org.tr/islam": { tr: "İslâm", en: "Islam" },
  "https://islamansiklopedisi.org.tr/kabe": { tr: "Kâbe", en: "The Kaaba" },
  "https://islamansiklopedisi.org.tr/muavvizeteyn": {
    tr: "Muavvizeteyn",
    en: "Al-Muawwidhatayn",
  },
  "https://islamansiklopedisi.org.tr/musamaha#1": {
    tr: "Müsamaha",
    en: "Tolerance",
  },
  "https://islamansiklopedisi.org.tr/muzdelife": {
    tr: "Müzdelife",
    en: "Muzdalifah",
  },
  "https://islamansiklopedisi.org.tr/namazgah": {
    tr: "Namazgâh",
    en: "Outdoor Prayer Place",
  },
  "https://islamansiklopedisi.org.tr/nemime": {
    tr: "Nemîme",
    en: "Malicious Tale-carrying",
  },
  "https://islamansiklopedisi.org.tr/rebiulevvel": {
    tr: "Rebîülevvel",
    en: "Rabi al-Awwal",
  },
  "https://islamansiklopedisi.org.tr/riya": { tr: "Riya", en: "Showing Off" },
  "https://islamansiklopedisi.org.tr/rusvet": { tr: "Rüşvet", en: "Bribery" },
  "https://islamansiklopedisi.org.tr/sadirvan": {
    tr: "Şadırvan",
    en: "Ablution Fountain",
  },
  "https://islamansiklopedisi.org.tr/saf": { tr: "Saf", en: "Rows in Salah" },
  "https://islamansiklopedisi.org.tr/safer": { tr: "Safer", en: "Safar" },
  "https://islamansiklopedisi.org.tr/selam": { tr: "Selam", en: "Greetings" },
  "https://islamansiklopedisi.org.tr/seyma": { tr: "Şeymâ", en: "Shayma" },
  "https://islamansiklopedisi.org.tr/suffe": { tr: "Suffe", en: "The Suffah" },
  "https://islamansiklopedisi.org.tr/teenni": {
    tr: "Teennî",
    en: "Deliberation",
  },
  "https://islamansiklopedisi.org.tr/tevbe-suresi": {
    tr: "Tevbe Sûresi",
    en: "Surah At-Tawbah",
  },
  "https://islamansiklopedisi.org.tr/ummu-eymen": {
    tr: "Ümmü Eymen",
    en: "Umm Ayman",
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
  "https://www.cdc.gov/hygiene/about/hair-and-scalp-hygiene.html": {
    tr: "Saç ve Saç Derisi Temizliği",
    en: "Hair and Scalp Hygiene",
  },
  "https://www.cdc.gov/hygiene/about/when-and-how-to-clean-and-disinfect-your-home.html":
    {
      tr: "Ev Temizliği ve Güvenli Ürün Kullanımı",
      en: "Home Cleaning and Safe Product Use",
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
  const tirmidhi = source.locator.match(/^Jami'? at-Tirmidhi (\d+)/);
  if (tirmidhi)
    return `${language === "tr" ? "Tirmizî" : "Jami' at-Tirmidhi"} ${tirmidhi[1]}`;
  const abuDawud = source.locator.match(/^Sunan Abi Dawud (\d+)/);
  if (abuDawud)
    return `${language === "tr" ? "Ebû Dâvûd" : "Sunan Abi Dawud"} ${abuDawud[1]}`;
  const encyclopediaTitle = encyclopediaTitles[source.url]?.[language];
  if (encyclopediaTitle)
    return `${language === "tr" ? "TDV İslâm Ansiklopedisi" : "TDV Encyclopaedia"} — ${encyclopediaTitle}`;
  if (
    source.url ===
    "https://www.ada.org/resources/ada-library/oral-health-topics/toothbrushes"
  )
    return language === "tr"
      ? "Amerikan Diş Hekimleri Birliği — Diş Fırçaları"
      : "American Dental Association — Toothbrushes";
  if (
    source.url ===
    "https://www.fda.gov/consumers/consumer-updates/7-tips-cleaning-fruits-vegetables"
  )
    return language === "tr"
      ? "FDA — Meyve ve Sebze Temizliği"
      : "FDA — Cleaning Fruits and Vegetables";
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
  if (source.url === "https://saudipedia.com/en/holy-makkah-municipality")
    return language === "tr"
      ? "Suudi Ansiklopedisi — Mekke Belediyesi"
      : "Saudipedia — Holy Makkah Municipality";
  return source.locator.split(/[;·]/)[0]!.trim();
}
