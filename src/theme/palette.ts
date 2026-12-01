/**
 * İslami Quiz brand palette. Keys are kept stable so every existing screen
 * resolves to the new brand values; legacy names map to their closest role.
 *
 * Brand core: deep green #073D35, dark #052C27, secondary green #126052,
 * gold #CDA85E, soft gold #E7D3A6, light bg #F7F6F2, surface #FFFFFF,
 * dark surface #10352F, text #162721, secondary text #697771, divider #E5E9E5.
 */
export const brandColors = {
  deepGreen: "#073D35",
  dark: "#052C27",
  green: "#126052",
  gold: "#CDA85E",
  softGold: "#E7D3A6",
  lightBg: "#F7F6F2",
  surface: "#FFFFFF",
  darkSurface: "#10352F",
  text: "#162721",
  /** Brand #697771 darkened slightly: the original is 4.3:1 on #F7F6F2 (fails AA). */
  textMuted: "#5D6A65",
  divider: "#E5E9E5",
  /** Text-safe gold for light surfaces (≥4.5:1 on white). */
  goldInk: "#7A5B1E",
  success: "#1D7A4C",
  successDark: "#7FD4A6",
  danger: "#B3362C",
  dangerDark: "#F2A39B",
} as const;

export const colors = {
  teal: brandColors.green,
  emerald: brandColors.green,
  turquoise: "#2E8C78",
  gold: brandColors.gold,
  orange: "#B8873A",
  blue: "#2F6E8F",
  coral: "#B65A4A",
  cream: brandColors.lightBg,
  navy: brandColors.dark,
  ink: brandColors.text,
  white: brandColors.surface,
  muted: brandColors.textMuted,
  creamBorder: brandColors.divider,
  paleGold: brandColors.softGold,
  darkGold: brandColors.goldInk,
  deepOrange: "#8A5A16",
  deepBlue: "#1F5370",
  deepCoral: "#8E3B2E",
  tealLight: "#A9D6C8",
  mint: "#E3F0EA",
  successInk: brandColors.success,
  danger: brandColors.danger,
  dangerBg: "#F8E7E4",
  canvas: "#ECEEE9",
  nightSurface: brandColors.darkSurface,
  nightCard: "#164239",
  nightText: "#F3F1EA",
  nightMuted: "#A7B7B0",
  sky: "#A9D6C8",
  sand: brandColors.softGold,
  bronze: "#A57A35",
  leaf: brandColors.green,
  deepTeal: brandColors.deepGreen,
  softCoral: "#D99A8C",
  warmWhite: brandColors.surface,
  softMint: "#EAF2EE",
  softRose: "#F8ECE9",
  softViolet: "#EEEDF3",
  mustard: brandColors.gold,
  dailyRed: "#8E3B2E",
  dailyOrange: "#9A6424",
} as const;

/** Semantic surfaces keep text readable in either saved/system theme. */
export function themePalette(dark: boolean) {
  return {
    dark,
    background: dark ? brandColors.dark : brandColors.lightBg,
    card: dark ? brandColors.darkSurface : brandColors.surface,
    text: dark ? colors.nightText : brandColors.text,
    muted: dark ? colors.nightMuted : brandColors.textMuted,
    border: dark ? "#24504A" : brandColors.divider,
    /** Quiet inset surface (grouped rows, inputs, tracks). */
    panel: dark ? "#0C302A" : "#F0F1EC",
    goldSurface: dark ? "#2F3420" : "#F6EFDF",
    goldInk: dark ? brandColors.softGold : brandColors.goldInk,
    goldBorder: dark ? "#8F7A49" : brandColors.gold,
    accent: dark ? colors.tealLight : brandColors.green,
    mintSurface: dark ? "#163F37" : colors.softMint,
    roseSurface: dark ? "#3A2A25" : colors.softRose,
    violetSurface: dark ? "#2B3236" : colors.softViolet,
    success: dark ? brandColors.successDark : brandColors.success,
    danger: dark ? brandColors.dangerDark : brandColors.danger,
    pattern: dark ? colors.tealLight : brandColors.green,
    /** Primary action fill and its foreground. */
    primary: dark ? brandColors.gold : brandColors.deepGreen,
    onPrimary: dark ? brandColors.dark : brandColors.surface,
    /** Answer feedback surfaces. */
    successSurface: dark ? "#173F2C" : "#E5F2EA",
    dangerSurface: dark ? "#45231F" : "#F8E7E4",
    track: dark ? "#24504A" : "#E3E6E1",
  };
}
export type ThemePalette = ReturnType<typeof themePalette>;

/** Scoped home accents: preserve semantic theme contrast without tinting other screens. */
export function homePalette(dark: boolean) {
  return {
    plaqueLight: brandColors.green,
    plaque: brandColors.deepGreen,
    plaqueDeep: brandColors.dark,
    gold: brandColors.gold,
    goldLight: brandColors.softGold,
    score: dark
      ? ([brandColors.darkSurface, brandColors.darkSurface] as const)
      : ([brandColors.surface, brandColors.surface] as const),
    scoreBorder: dark ? "#24504A" : brandColors.divider,
    scoreInk: dark ? colors.nightText : brandColors.text,
    scoreIcon: dark ? colors.tealLight : brandColors.green,
    badges: dark
      ? ([brandColors.darkSurface, brandColors.darkSurface] as const)
      : ([brandColors.surface, brandColors.surface] as const),
    badgeBorder: dark ? "#24504A" : brandColors.divider,
    badgeInk: dark ? colors.nightText : brandColors.text,
    badgeIcon: dark ? brandColors.softGold : brandColors.goldInk,
    nav: dark ? brandColors.darkSurface : brandColors.surface,
  };
}
/** Difficulty keeps three distinguishable but brand-quiet tones. */
export function difficultyPalette(
  tone: "easy" | "medium" | "hard",
  dark: boolean,
) {
  const tones = {
    easy: {
      gradient: dark
        ? (["#1B4A3C", "#1B4A3C"] as const)
        : (["#EAF2EE", "#EAF2EE"] as const),
      edge: dark ? "#4E8F78" : "#8DBCA9",
      ink: dark ? "#D3EDE2" : "#1D5B48",
      icon: dark ? "#8FD1B6" : brandColors.green,
    },
    medium: {
      gradient: dark
        ? (["#3A3622", "#3A3622"] as const)
        : (["#F6EFDF", "#F6EFDF"] as const),
      edge: dark ? "#9C8550" : brandColors.gold,
      ink: dark ? brandColors.softGold : brandColors.goldInk,
      icon: dark ? brandColors.softGold : brandColors.goldInk,
    },
    hard: {
      gradient: dark
        ? (["#432C27", "#432C27"] as const)
        : (["#F8ECE9", "#F8ECE9"] as const),
      edge: dark ? "#A0675B" : "#C98E81",
      ink: dark ? "#F3D2CA" : "#7C3326",
      icon: dark ? "#E9A797" : "#9A4434",
    },
  };
  return tones[tone];
}
