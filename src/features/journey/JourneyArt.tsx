import React from "react";
import { Image, type StyleProp, type ImageStyle } from "react-native";
export const journeyArt = {
  hero: require("../../../assets/art/journey/hero.png"),
  landscape: require("../../../assets/art/journey/landscape-vivid.jpg"),
};
export function JourneyArt({ style }: { style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={journeyArt.hero}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      resizeMode="contain"
      style={[{ width: "100%", height: 190 }, style]}
    />
  );
}
