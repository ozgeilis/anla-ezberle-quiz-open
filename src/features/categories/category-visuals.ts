import type { LearningTopicId } from "../../content/questions/learning-topics-v1";
import type { TopicArtworkId } from "../../components/game/TopicArtwork";

/** Every topic/seasonal card shares one brand surface; the approved artwork carries identity. */
const BRAND_CARD = ["#126052", "#0B4A40", "#073D35"] as const;

/** One visual catalogue for the existing editorial learning-topic IDs. */
export const topicVisuals: Record<
  LearningTopicId,
  { readonly colors: readonly [string, string, string] }
> = {
  quran: { colors: BRAND_CARD },
  siyer: { colors: BRAND_CARD },
  peygamberler: { colors: BRAND_CARD },
  fikih: { colors: BRAND_CARD },
  akaid: { colors: BRAND_CARD },
  ahlak: { colors: BRAND_CARD },
  islam_tarihi: { colors: BRAND_CARD },
  sahabe: { colors: BRAND_CARD },
  dualar: { colors: BRAND_CARD },
  medeniyet: { colors: BRAND_CARD },
};

export type SeasonalCategory = {
  readonly id: Exclude<TopicArtworkId, LearningTopicId | "children">;
  readonly title: string;
  readonly subtitle: string;
  readonly colors: readonly [string, string, string];
};

/** Editorial previews only, not new playable banks or release approvals. */
export const specialTimes: readonly SeasonalCategory[] = [
  {
    id: "ramazan",
    title: "Ramazan",
    subtitle: "Oruç, ibadet ve paylaşma",
    colors: BRAND_CARD,
  },
  {
    id: "kadir_gecesi",
    title: "Kadir Gecesi",
    subtitle: "Kıymetli bir gece",
    colors: BRAND_CARD,
  },
  {
    id: "ramazan_bayrami",
    title: "Ramazan Bayramı",
    subtitle: "Bayramın güzellikleri",
    colors: BRAND_CARD,
  },
  {
    id: "kurban_bayrami",
    title: "Kurban Bayramı",
    subtitle: "Dayanışma ve paylaşma",
    colors: BRAND_CARD,
  },
  {
    id: "hac_mevsimi",
    title: "Hac Mevsimi",
    subtitle: "Kutsal yolculuk",
    colors: BRAND_CARD,
  },
  {
    id: "muharrem_asura",
    title: "Muharrem ve Aşure",
    subtitle: "Tarih ve gelenekler",
    colors: BRAND_CARD,
  },
];
