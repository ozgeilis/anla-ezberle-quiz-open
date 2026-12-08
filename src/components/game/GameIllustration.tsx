import React from "react";
import { Image, type StyleProp, type ImageStyle } from "react-native";

export const gameArt = {
  hero: require("../../../assets/art/trivia/hero.png"),
  quran: require("../../../assets/art/trivia/quran.png"),
  siyer: require("../../../assets/art/trivia/siyer.png"),
  fikih: require("../../../assets/art/trivia/fikih.png"),
  history: require("../../../assets/art/trivia/history.png"),
  social: require("../../../assets/art/trivia/social.png"),
  children: require("../../../assets/art/trivia/children.png"),
  badges: require("../../../assets/art/trivia/badges.png"),
  daily: require("../../../assets/art/trivia/daily.png"),
  progress: require("../../../assets/art/trivia/progress.png"),
  success: require("../../../assets/art/trivia/success.png"),
  encourage: require("../../../assets/art/trivia/encourage.png"),
} as const;
export type GameArtId = keyof typeof gameArt;
/** Decorative pixels only. Labels and all game/account actions remain real UI. */
export function GameIllustration({
  name,
  size = 112,
  style,
  testID,
}: {
  name: GameArtId;
  size?: number;
  style?: StyleProp<ImageStyle>;
  testID?: string;
}) {
  return (
    <Image
      source={gameArt[name]}
      accessible={false}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      accessibilityIgnoresInvertColors
      resizeMode="contain"
      testID={testID}
      style={[{ width: size, height: size }, style]}
    />
  );
}
