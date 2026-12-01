import { useColorScheme } from "react-native";
import { useGameDisplay } from "../storage/GameProvider";
import { brandColors, colors, themePalette } from "./palette";
export {
  brandColors,
  colors,
  themePalette,
  homePalette,
  difficultyPalette,
} from "./palette";
export type { ThemePalette } from "./palette";
/** Manrope ships real 400–800 weight files with full Turkish (Latin Ext-A) glyphs. */
export const fonts = {
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  /** Legacy "heavy" maps to 700: the premium scale tops out at bold, and
   * the 800 file is no longer bundled. */
  heavy: "Manrope_700Bold",
} as const;
export const radius = {
  sm: 10,
  md: 14,
  card: 16,
  lg: 18,
  modal: 22,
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
  display: [34, 40],
  hero: [28, 34],
  page: [26, 32],
  question: [21, 29],
  section: [18, 24],
  card: [16, 22],
  body: [15, 22],
  small: [14, 20],
  description: [13, 18],
  label: [12, 16],
  navigation: [11, 14],
} as const;
/** Semantic type roles (size, weight) for the premium scale. */
export const type = {
  pageTitle: { size: 28, weight: "semibold" },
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
  action: 16,
  section: 18,
  question: 21,
  score: 36,
};
export const shadows = {
  card: "0px 1px 2px rgba(7, 61, 53, 0.06)",
  answer: "0px 1px 2px rgba(7, 61, 53, 0.06)",
  button: "0px 2px 6px rgba(5, 44, 39, 0.14)",
  goldButton: "0px 2px 6px rgba(5, 44, 39, 0.14)",
  reward: "0px 4px 16px rgba(5, 44, 39, 0.10)",
  selected: `0px 0px 0px 2px ${brandColors.gold}`,
  categorySelected: `0px 0px 0px 2px ${brandColors.gold}`,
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
/** Legacy game-card fills now resolve to one quiet brand family. */
export const colorCardPalettes = {
  green: [brandColors.green, brandColors.deepGreen, brandColors.deepGreen],
  blue: [brandColors.deepGreen, brandColors.dark, brandColors.dark],
  gold: [brandColors.softGold, brandColors.gold, brandColors.gold],
  purple: [brandColors.green, brandColors.deepGreen, brandColors.dark],
  coral: [brandColors.softGold, brandColors.gold, brandColors.gold],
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
