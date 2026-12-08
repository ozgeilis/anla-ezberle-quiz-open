/**
 * İslami Quiz brand palette. Keys are kept stable so every existing screen
 * resolves to the new brand values; legacy names map to their closest role.
 *
 * Emerald #075E68 / #075E68, deep teal #172D36, warm gold #F3C754.
 * Light canvas #F9F8F4 and dark card #243D47. Semantic foregrounds
 * remain contrast-tested; accent colour is never the only state indicator.
 */
export const brandColors = {
  deepGreen: "#075E68",
  dark: "#172D36",
  green: "#075E68",
  gold: "#F3C754",
  softGold: "#F7E6AE",
  lightBg: "#F9F8F4",
  surface: "#FFFFFF",
  darkSurface: "#243D47",
  text: "#202C34",
  /** Brand #697771 darkened slightly: the original is 4.3:1 on #F7F6F2 (fails AA). */
  textMuted: "#59686D",
  divider: "#E1E4DF",
  /** Text-safe gold for light surfaces (≥4.5:1 on white). */
  goldInk: "#71521C",
  success: "#12654F",
  successDark: "#8FD9BB",
  danger: "#B2453C",
  dangerDark: "#FFB2A7",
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
  nightMuted: "#B7C7CC",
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
    border: dark ? "#3D5962" : brandColors.divider,
    /** Quiet inset surface (grouped rows, inputs, tracks). */
    panel: dark ? "#1D343D" : "#EFEFEB",
    goldSurface: dark ? "#3B3927" : "#F5ECD5",
    goldInk: dark ? brandColors.softGold : brandColors.goldInk,
    goldBorder: dark ? "#8F7A49" : brandColors.gold,
    accent: dark ? colors.tealLight : brandColors.green,
    mintSurface: dark ? "#24434B" : colors.softMint,
    roseSurface: dark ? "#3A2A25" : colors.softRose,
    violetSurface: dark ? "#2B3236" : colors.softViolet,
    success: dark ? brandColors.successDark : brandColors.success,
    danger: dark ? brandColors.dangerDark : brandColors.danger,
    pattern: dark ? colors.tealLight : brandColors.green,
    /** Primary action fill and its foreground. */
    primary: dark ? "#A1DADF" : brandColors.deepGreen,
    onPrimary: dark ? brandColors.dark : brandColors.surface,
    /** Answer feedback surfaces. */
    successSurface: dark ? "#173F2C" : "#E5F2EA",
    dangerSurface: dark ? "#45231F" : "#F8E7E4",
    track: dark ? "#3D5962" : "#E3E6E1",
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
    scoreBorder: dark ? "#3D5962" : brandColors.divider,
    scoreInk: dark ? colors.nightText : brandColors.text,
    scoreIcon: dark ? colors.tealLight : brandColors.green,
    badges: dark
      ? ([brandColors.darkSurface, brandColors.darkSurface] as const)
      : ([brandColors.surface, brandColors.surface] as const),
    badgeBorder: dark ? "#3D5962" : brandColors.divider,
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
        : (["#F5ECD5", "#F5ECD5"] as const),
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

/** Small accents get a brighter foreground on dark surfaces, without changing the brand text. */
export function homeActionTone(id: string, dark: boolean) {
  const tones: Record<string, { edge: string; light: string; dark: string }> = {
    daily: { edge: "#BD653E", light: "#A14C2C", dark: "#EFAC8C" },
    social: { edge: "#7764A4", light: "#6B548F", dark: "#C7B6ED" },
    score: { edge: "#167C83", light: "#14666B", dark: "#8AD3D7" },
    badges: { edge: "#A57B27", light: "#71521C", dark: "#F7E6AE" },
  };
  const tone = tones[id] ?? tones.score!;
  return { edge: tone.edge, icon: dark ? tone.dark : tone.light };
}

/** Deliberately separate learning surfaces: never colour the adult app with this palette. */
export const childPalette = {
  ink: "#203E32",
  muted: "#516549",
  edge: "#CEDBBE",
  background: "#F7F5E9",
  card: "#FFFDF5",
  panel: "#DFEACC",
  accent: "#497542",
  success: "#6C9149",
  wrong: "#B46E4F",
  feedback: "#EEE9D2",
  error: "#8C352F",
  gradient: ["#E3EDCC", "#F3E6BC"],
} as const;

/** Material palette for the adult editorial surfaces; never used by child UI. */
export function premiumPalette(dark: boolean) {
  const p = themePalette(dark);
  return {
    canvas: p.background,
    paper: p.card,
    inset: p.panel,
    edge: p.border,
    ink: p.text,
    muted: p.muted,
    goldInk: p.goldInk,
    stage: dark
      ? (["#243D47", "#243D47", "#243D47"] as const)
      : (["#E6F2EF", "#E6F2EF", "#E6F2EF"] as const),
    onStage: p.text,
    stageMuted: p.muted,
    stageEdge: p.border,
  };
}
