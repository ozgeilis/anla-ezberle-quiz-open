import { useColorScheme } from "react-native";
import { useGameDisplay } from "../storage/GameProvider";
import { brandColors, colors, themePalette } from "./palette";
export {
  brandColors,
  colors,
  themePalette,
  homePalette,
  difficultyPalette,
  premiumPalette,
} from "./palette";
export type { ThemePalette } from "./palette";
/** Shared Turkish/English body typography; display roles use Outfit. */
export const fonts = {
  regular: "Figtree_500",
  medium: "Figtree_600",
  semibold: "Figtree_700",
  bold: "Figtree_800",
  heavy: "Figtree_800",
} as const;
export const displayFonts = {
  semibold: "Figtree_700",
  bold: "Figtree_800",
} as const;
/** Calligraphic lettering kept for the player's own name. */
export const nameFont = "Messiri_700";
export const arabicFonts = {
  regular: "Cairo_500",
  medium: "Cairo_600",
  semibold: "Cairo_700",
  bold: "Cairo_800",
  heavy: "Cairo_800",
} as const;
/** Covers scholarly transliteration glyphs that the interface family lacks. */
export const scholarlyFonts = {
  regular: "Jakarta_500",
  medium: "Jakarta_500",
  semibold: "Jakarta_700",
  bold: "Jakarta_700",
  heavy: "Jakarta_700",
} as const;
export const radius = {
  sm: 10,
  md: 16,
  card: 22,
  lg: 20,
  modal: 26,
  pill: 999,
};
/** 4-pt spacing scale. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};
/** [fontSize, lineHeight] pairs; Txt picks the line height for these sizes. */
export const typography = {
  display: [34, 44],
  hero: [28, 36],
  page: [26, 34],
  question: [21, 30],
  section: [18, 24],
  card: [16, 24],
  body: [15, 22],
  small: [14, 20],
  description: [13, 20],
  label: [12, 18],
  navigation: [11, 14],
} as const;
/** Semantic type roles (size, weight) for the premium scale. */
export const type = {
  pageTitle: { size: 26, weight: "semibold" },
  sectionTitle: { size: 18, weight: "semibold" },
  question: { size: 21, weight: "medium" },
  body: { size: 15, weight: "regular" },
  bodyStrong: { size: 15, weight: "semibold" },
  secondary: { size: 13, weight: "regular" },
  label: { size: 12, weight: "medium" },
  stat: { size: 24, weight: "semibold" },
} as const;
export const typeScale = {
  caption: 12,
  body: 15,
  option: 16,
  action: 18,
  section: 18,
  question: 21,
  score: 36,
};
export const shadows = {
  card: "none",
  answer: "none",
  button: "0px 6px 14px rgba(3, 60, 70, 0.30)",
  goldButton: "0px 5px 12px rgba(86, 56, 0, 0.24)",
  reward: "0px 4px 16px rgba(5, 44, 39, 0.10)",
  selected: `0px 0px 0px 2px ${brandColors.green}`,
  categorySelected: `0px 0px 0px 2px ${brandColors.green}`,
  dock: "0px -1px 0px rgba(7, 61, 53, 0.06)",
} as const;
/** Gradients are reserved for the brand header and primary CTA only. */
export const gradients = {
  hero: [brandColors.green, brandColors.deepGreen, brandColors.dark],
  action: [brandColors.softGold, brandColors.gold, brandColors.gold],
  mustard: [brandColors.softGold, brandColors.gold, brandColors.gold],
  green: [brandColors.green, brandColors.deepGreen],
  reward: [brandColors.green, brandColors.deepGreen, brandColors.dark],
  warm: [colors.cream, colors.paleGold],
  daily: [brandColors.green, brandColors.deepGreen, brandColors.dark],
} as const;
/** Accent families used for game surfaces; emerald and gold remain the brand core. */
export const colorCardPalettes = {
  green: [brandColors.green, brandColors.deepGreen, brandColors.deepGreen],
  blue: ["#267A94", "#17566E", "#113E53"],
  gold: [brandColors.softGold, brandColors.gold, brandColors.gold],
  purple: ["#64549B", "#443574", "#302657"],
  coral: ["#DC7654", "#BC573E", "#93402F"],
} as const;
export function useTheme() {
  const { profile } = useGameDisplay();
  const system = useColorScheme();
  const dark =
    profile.theme === "dark" ||
    (profile.theme === "system" && system === "dark");
  return themePalette(dark);
}
export const categoryGradients = {
  quran: [brandColors.green, brandColors.deepGreen, brandColors.deepGreen],
  prophets: [brandColors.green, brandColors.deepGreen, brandColors.deepGreen],
  history: [brandColors.green, brandColors.deepGreen, brandColors.deepGreen],
  general: [brandColors.green, brandColors.deepGreen, brandColors.deepGreen],
} as const;
