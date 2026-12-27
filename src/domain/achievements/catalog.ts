import { learningTopicsV1 } from "../../content/questions/learning-topics-v1";
export type BadgeIcon =
  | "flag"
  | "book-open"
  | "sun"
  | "moon"
  | "star"
  | "award"
  | "compass"
  | "users"
  | "zap"
  | "check-circle"
  | "target"
  | "heart"
  | "map"
  | "feather"
  | "shield"
  | "gift"
  | "grid"
  | "edit-3"
  | "check-square"
  | "link"
  | "flame";
export type BadgeGroup =
  "category" | "seasonal" | "general" | "social" | "journey";
export type Metric =
  | "rounds"
  | "correct"
  | "perfect"
  | "daily"
  | "topics"
  | "friends"
  | "opponents"
  | "wins"
  | "liveRounds"
  | "liveWins"
  | "livePerfect"
  | "liveFriends"
  | "stages"
  | "stars"
  | "flawless"
  | "questDays"
  | "streak"
  | "word"
  | "blank"
  | "truefalse"
  | "puzzle";
export type Requirement = { metric: Metric; target: number };
export interface BadgeDefinition {
  id: string;
  title: string;
  group: BadgeGroup;
  subject?: string;
  tier?: "bronze" | "silver" | "gold" | "diamond";
  icon: BadgeIcon;
  color: string;
  requirements: readonly Requirement[];
  description: string;
}
const icons: BadgeIcon[] = [
  "book-open",
  "sun",
  "map",
  "compass",
  "shield",
  "heart",
  "flag",
  "users",
  "feather",
  "award",
];
const colors = [
  "#087C71",
  "#187D97",
  "#396FB0",
  "#A86324",
  "#5C59A5",
  "#BE526B",
  "#A16B29",
  "#7962B1",
  "#7564AD",
  "#128C91",
];
export const masteryTiers = [
  {
    id: "bronze",
    name: "Bronz",
    suffix: "İlk Keşif",
    requirements: [{ metric: "rounds", target: 1 }],
  },
  {
    id: "silver",
    name: "Gümüş",
    suffix: "İz Sürücü",
    requirements: [
      { metric: "rounds", target: 5 },
      { metric: "correct", target: 25 },
    ],
  },
  {
    id: "gold",
    name: "Altın",
    suffix: "Derin Keşif",
    requirements: [
      { metric: "rounds", target: 10 },
      { metric: "correct", target: 70 },
      { metric: "perfect", target: 1 },
    ],
  },
  {
    id: "diamond",
    name: "Elmas",
    suffix: "Koleksiyon Ustası",
    requirements: [
      { metric: "rounds", target: 20 },
      { metric: "correct", target: 150 },
      { metric: "perfect", target: 3 },
    ],
  },
] as const;
export const seasonalSubjects = [
  { id: "ramazan", title: "Ramazan", icon: "moon", color: "#315590" },
  { id: "kadir_gecesi", title: "Kadir Gecesi", icon: "star", color: "#6650A2" },
  {
    id: "ramazan_bayrami",
    title: "Ramazan Bayramı",
    icon: "heart",
    color: "#BF5A68",
  },
  {
    id: "kurban_bayrami",
    title: "Kurban Bayramı",
    icon: "users",
    color: "#25836C",
  },
  {
    id: "hac_mevsimi",
    title: "Hac Mevsimi",
    icon: "compass",
    color: "#A3742C",
  },
  {
    id: "muharrem_asura",
    title: "Muharrem ve Aşure",
    icon: "sun",
    color: "#946783",
  },
] as const;
const metricNames: Record<Metric, string> = {
  rounds: "farklı soru setli tur",
  correct: "doğru cevap",
  perfect: "kusursuz tur",
  daily: "farklı günlük yarışma",
  topics: "farklı öğrenme konusu",
  friends: "kabul edilmiş arkadaş",
  opponents: "farklı rakiple tamamlanmış düello",
  wins: "farklı rakibe karşı galibiyet",
  liveRounds: "tamamlanmış canlı yarışma",
  liveWins: "canlı yarışma zaferi",
  livePerfect: "kusursuz canlı tur",
  liveFriends: "farklı arkadaşla canlı yarışma",
  stages: "bölüm",
  stars: "yıldız",
  flawless: "üç yıldızlı bölüm",
  questDays: "görev günü",
  streak: "gün üst üste",
  word: "harf bulmacası",
  blank: "boşluk doldurma",
  truefalse: "doğru / yanlış",
  puzzle: "eşleştirme",
};
export const describeRequirements = (rules: readonly Requirement[]) =>
  rules.map((r) => `${r.target} ${metricNames[r.metric]}`).join(" · ");
const make = (
  id: string,
  title: string,
  icon: BadgeIcon,
  color: string,
  requirements: readonly Requirement[],
  group: BadgeGroup,
): BadgeDefinition => ({
  id,
  title,
  icon,
  color,
  requirements,
  group,
  description: describeRequirements(requirements),
});
/** Everything a player can still earn on the road from the first stage to the last. */
const journeyBadges: readonly BadgeDefinition[] = [
  {
    ...make(
      "stages_10",
      "İlk Tepe",
      "flag",
      "#0A9A90",
      [{ metric: "stages", target: 10 }],
      "journey",
    ),
    description: "Yolculukta 10 bölüm geç.",
  },
  {
    ...make(
      "stages_20",
      "Keşif Yolu",
      "flag",
      "#2F8F4E",
      [{ metric: "stages", target: 20 }],
      "journey",
    ),
    description: "Yolculukta 20 bölüm geç.",
  },
  {
    ...make(
      "stages_30",
      "Yeni Ufuk",
      "flag",
      "#2F62D9",
      [{ metric: "stages", target: 30 }],
      "journey",
    ),
    description: "Yolculukta 30 bölüm geç.",
  },
  {
    ...make(
      "stages_40",
      "Meraklı Yolcu",
      "flag",
      "#6A45E8",
      [{ metric: "stages", target: 40 }],
      "journey",
    ),
    description: "Yolculukta 40 bölüm geç.",
  },
  {
    ...make(
      "stages_50",
      "Elli Adım",
      "flag",
      "#C2410C",
      [{ metric: "stages", target: 50 }],
      "journey",
    ),
    description: "Yolculukta 50 bölüm geç.",
  },
  {
    ...make(
      "stages_60",
      "Bağ Kuran",
      "flag",
      "#0E7490",
      [{ metric: "stages", target: 60 }],
      "journey",
    ),
    description: "Yolculukta 60 bölüm geç.",
  },
  {
    ...make(
      "stages_70",
      "Derin İz",
      "flag",
      "#1E3A8A",
      [{ metric: "stages", target: 70 }],
      "journey",
    ),
    description: "Yolculukta 70 bölüm geç.",
  },
  {
    ...make(
      "stages_80",
      "Usta Yolcu",
      "flag",
      "#9D174D",
      [{ metric: "stages", target: 80 }],
      "journey",
    ),
    description: "Yolculukta 80 bölüm geç.",
  },
  {
    ...make(
      "stages_90",
      "Kararlı Yolcu",
      "flag",
      "#5B21B6",
      [{ metric: "stages", target: 90 }],
      "journey",
    ),
    description: "Yolculukta 90 bölüm geç.",
  },
  {
    ...make(
      "stages_100",
      "Yüz Bölüm",
      "flag",
      "#B91C1C",
      [{ metric: "stages", target: 100 }],
      "journey",
    ),
    description: "Yolculukta 100 bölüm geç.",
  },
  {
    ...make(
      "stages_125",
      "Zirveye Doğru",
      "flag",
      "#7E22CE",
      [{ metric: "stages", target: 125 }],
      "journey",
    ),
    description: "Yolculukta 125 bölüm geç.",
  },
  {
    ...make(
      "stages_150",
      "Zirve",
      "flag",
      "#C77700",
      [{ metric: "stages", target: 150 }],
      "journey",
    ),
    description: "Yolculukta 150 bölüm geç.",
  },
  {
    ...make(
      "stars_15",
      "Yıldız Toplayıcı",
      "star",
      "#D97706",
      [{ metric: "stars", target: 15 }],
      "journey",
    ),
    description: "Yolculukta 15 yıldız topla.",
  },
  {
    ...make(
      "stars_50",
      "Yıldız Avcısı",
      "star",
      "#2563EB",
      [{ metric: "stars", target: 50 }],
      "journey",
    ),
    description: "Yolculukta 50 yıldız topla.",
  },
  {
    ...make(
      "stars_100",
      "Yıldız Kümesi",
      "star",
      "#7C3AED",
      [{ metric: "stars", target: 100 }],
      "journey",
    ),
    description: "Yolculukta 100 yıldız topla.",
  },
  {
    ...make(
      "stars_200",
      "Gökyüzü",
      "star",
      "#0369A1",
      [{ metric: "stars", target: 200 }],
      "journey",
    ),
    description: "Yolculukta 200 yıldız topla.",
  },
  {
    ...make(
      "stars_300",
      "Samanyolu",
      "star",
      "#312E81",
      [{ metric: "stars", target: 300 }],
      "journey",
    ),
    description: "Yolculukta 300 yıldız topla.",
  },
  {
    ...make(
      "flawless_1",
      "Üç Yıldız",
      "award",
      "#E11D48",
      [{ metric: "flawless", target: 1 }],
      "journey",
    ),
    description: "1 bölümü üç yıldızla geç.",
  },
  {
    ...make(
      "flawless_10",
      "Parlak On",
      "award",
      "#0D9488",
      [{ metric: "flawless", target: 10 }],
      "journey",
    ),
    description: "10 bölümü üç yıldızla geç.",
  },
  {
    ...make(
      "flawless_25",
      "Işık Ustası",
      "award",
      "#4F46E5",
      [{ metric: "flawless", target: 25 }],
      "journey",
    ),
    description: "25 bölümü üç yıldızla geç.",
  },
  {
    ...make(
      "flawless_50",
      "Kusursuz Yol",
      "award",
      "#B45309",
      [{ metric: "flawless", target: 50 }],
      "journey",
    ),
    description: "50 bölümü üç yıldızla geç.",
  },
  {
    ...make(
      "quests_1",
      "Görev Tamam",
      "gift",
      "#16A34A",
      [{ metric: "questDays", target: 1 }],
      "journey",
    ),
    description: "1 gün günün üç görevini de bitir.",
  },
  {
    ...make(
      "quests_7",
      "Görev Haftası",
      "gift",
      "#DB2777",
      [{ metric: "questDays", target: 7 }],
      "journey",
    ),
    description: "7 gün günün üç görevini de bitir.",
  },
  {
    ...make(
      "quests_30",
      "Görev Ayı",
      "gift",
      "#7C2D12",
      [{ metric: "questDays", target: 30 }],
      "journey",
    ),
    description: "30 gün günün üç görevini de bitir.",
  },
  {
    ...make(
      "streak_3",
      "Üç Gün Üst Üste",
      "flame",
      "#F97316",
      [{ metric: "streak", target: 3 }],
      "journey",
    ),
    description: "3 gün üst üste oyna.",
  },
  {
    ...make(
      "streak_7",
      "Tam Bir Hafta",
      "flame",
      "#EF4444",
      [{ metric: "streak", target: 7 }],
      "journey",
    ),
    description: "7 gün üst üste oyna.",
  },
  {
    ...make(
      "streak_14",
      "İki Hafta",
      "flame",
      "#C026D3",
      [{ metric: "streak", target: 14 }],
      "journey",
    ),
    description: "14 gün üst üste oyna.",
  },
  {
    ...make(
      "streak_30",
      "Kesintisiz Ay",
      "flame",
      "#991B1B",
      [{ metric: "streak", target: 30 }],
      "journey",
    ),
    description: "30 gün üst üste oyna.",
  },
  {
    ...make(
      "play_word",
      "Harf Ustası",
      "grid",
      "#6D28D9",
      [{ metric: "word", target: 5 }],
      "journey",
    ),
    description: "Harf Bulmacası oyununda 5 tur bitir.",
  },
  {
    ...make(
      "play_blank",
      "Boşluk Avcısı",
      "edit-3",
      "#DC2626",
      [{ metric: "blank", target: 5 }],
      "journey",
    ),
    description: "Boşluk Doldurma oyununda 5 tur bitir.",
  },
  {
    ...make(
      "play_truefalse",
      "Doğruyu Bilen",
      "check-square",
      "#1D4ED8",
      [{ metric: "truefalse", target: 5 }],
      "journey",
    ),
    description: "Doğru / Yanlış oyununda 5 tur bitir.",
  },
  {
    ...make(
      "play_puzzle",
      "Eşleştirme Ustası",
      "link",
      "#047857",
      [{ metric: "puzzle", target: 5 }],
      "journey",
    ),
    description: "Eşleştir ve Sırala oyununda 5 tur bitir.",
  },
];
export const badgeCatalog: readonly BadgeDefinition[] = [
  ...journeyBadges,
  ...learningTopicsV1.flatMap((topic, i) =>
    masteryTiers.map((tier) => ({
      ...make(
        `topic_${topic.id}_${tier.id}`,
        `${topic.title} · ${tier.suffix}`,
        icons[i]!,
        colors[i]!,
        tier.requirements,
        "category",
      ),
      subject: topic.id,
      tier: tier.id,
      description: `${topic.title}: ${describeRequirements(tier.requirements)}.`,
    })),
  ),
  ...seasonalSubjects.flatMap((topic) =>
    [
      { name: "İlk Sayfa", requirements: [{ metric: "rounds", target: 1 }] },
      {
        name: "Keşif Hatırası",
        requirements: [
          { metric: "rounds", target: 3 },
          { metric: "correct", target: 15 },
        ],
      },
      {
        name: "Tam İsabet",
        requirements: [
          { metric: "rounds", target: 5 },
          { metric: "correct", target: 35 },
          { metric: "perfect", target: 1 },
        ],
      },
    ].map((tier, i) => ({
      ...make(
        `season_${topic.id}_${i + 1}`,
        `${topic.title} · ${tier.name}`,
        topic.icon,
        topic.color,
        tier.requirements as Requirement[],
        "seasonal",
      ),
      subject: topic.id,
      tier: (["bronze", "silver", "gold"] as const)[i],
    })),
  ),
  {
    ...make(
      "first",
      "İlk adım",
      "flag",
      "#087D70",
      [{ metric: "rounds", target: 1 }],
      "general",
    ),
    description: "İlk yarışmanı tamamla.",
  },
  {
    ...make(
      "five",
      "Bilgi ışığı",
      "check-circle",
      "#AE7716",
      [{ metric: "correct", target: 5 }],
      "general",
    ),
    description: "Toplam 5 doğru cevaba ulaş.",
  },
  {
    ...make(
      "perfect",
      "Kusursuz tur",
      "star",
      "#B57916",
      [{ metric: "perfect", target: 1 }],
      "general",
    ),
    description: "Bir yarışmada 10 soruyu da doğru yanıtla.",
  },
  {
    ...make(
      "explorer",
      "Meraklı kâşif",
      "compass",
      "#B5576E",
      [{ metric: "topics", target: 4 }],
      "general",
    ),
    description: "4 farklı öğrenme konusunda tur tamamla.",
  },
  make(
    "rounds_10",
    "On Durak",
    "flag",
    "#0A8D7D",
    [{ metric: "rounds", target: 10 }],
    "general",
  ),
  make(
    "rounds_50",
    "Uzun Yolculuk",
    "map",
    "#427E9B",
    [{ metric: "rounds", target: 50 }],
    "general",
  ),
  make(
    "correct_100",
    "Yüz Doğru",
    "check-circle",
    "#8A6B32",
    [{ metric: "correct", target: 100 }],
    "general",
  ),
  make(
    "correct_500",
    "Beş Yüz Keşif",
    "award",
    "#5E699A",
    [{ metric: "correct", target: 500 }],
    "general",
  ),
  make(
    "daily_1",
    "Bugünün Keşfi",
    "sun",
    "#AA7D18",
    [{ metric: "daily", target: 1 }],
    "general",
  ),
  make(
    "daily_7",
    "Yedi Günlük Albüm",
    "sun",
    "#B3702D",
    [{ metric: "daily", target: 7 }],
    "general",
  ),
  make(
    "topics_5",
    "Beş Kapı",
    "book-open",
    "#287F83",
    [{ metric: "topics", target: 5 }],
    "general",
  ),
  make(
    "topics_10",
    "Bütün Konular",
    "compass",
    "#7062A2",
    [{ metric: "topics", target: 10 }],
    "general",
  ),
  make(
    "friend_first",
    "İlk Arkadaş",
    "users",
    "#168978",
    [{ metric: "friends", target: 1 }],
    "social",
  ),
  make(
    "friend_five",
    "Keşif Çemberi",
    "users",
    "#4486A0",
    [{ metric: "friends", target: 5 }],
    "social",
  ),
  make(
    "duel_first",
    "Düelloya Merhaba",
    "zap",
    "#B57822",
    [{ metric: "opponents", target: 1 }],
    "social",
  ),
  make(
    "duel_five",
    "Beş Rakip",
    "target",
    "#466CB0",
    [{ metric: "opponents", target: 5 }],
    "social",
  ),
  make(
    "duel_win",
    "İlk Galibiyet",
    "flag",
    "#AF586F",
    [{ metric: "wins", target: 1 }],
    "social",
  ),
  {
    ...make(
      "duel_perfect",
      "Düelloda Tam İsabet",
      "star",
      "#7860AF",
      [{ metric: "perfect", target: 1 }],
      "social",
    ),
    description: "İki tarafı tamamlanmış gerçek düelloda 10/10 doğru yap.",
  },
  make(
    "live_first",
    "İlk Canlı Yarışma",
    "zap",
    "#0AA8A7",
    [{ metric: "liveRounds", target: 1 }],
    "social",
  ),
  make(
    "live_win",
    "İlk Canlı Zafer",
    "flag",
    "#E5A51D",
    [{ metric: "liveWins", target: 1 }],
    "social",
  ),
  make(
    "live_wins5",
    "Bilgi Şampiyonu",
    "award",
    "#E5A51D",
    [{ metric: "liveWins", target: 5 }],
    "social",
  ),
  make(
    "live_wins20",
    "Ustalar Arenası",
    "shield",
    "#1683E8",
    [{ metric: "liveWins", target: 20 }],
    "social",
  ),
  make(
    "live_perfect",
    "Canlı Yarışmada Tam İsabet",
    "star",
    "#078C68",
    [{ metric: "livePerfect", target: 1 }],
    "social",
  ),
  {
    ...make(
      "live_friends",
      "Dostlarla Bilgi",
      "users",
      "#FF6471",
      [{ metric: "liveFriends", target: 3 }],
      "social",
    ),
    description: "Üç farklı arkadaşınla ödüle uygun canlı yarışmalar tamamla.",
  },
];

/**
 * Subjects can no longer be chosen, so these awards cannot be earned any more.
 * Definitions stay: whoever holds one keeps it in the album.
 */
export const isRetiredBadge = (badge: BadgeDefinition) =>
  badge.group === "category" ||
  badge.requirements.some((r) => r.metric === "topics");
