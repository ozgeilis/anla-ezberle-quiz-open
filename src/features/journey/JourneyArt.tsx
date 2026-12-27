import React from "react";
import { Image, type StyleProp, type ImageStyle } from "react-native";
export const journeyArt = {
  hero: require("../../../assets/art/journey/hero.png"),
  /** Slices of one painted world; see scripts/paint-journey.py. */
  chapters: [
    require("../../../assets/art/journey/chapter-01.jpg"),
    require("../../../assets/art/journey/chapter-02.jpg"),
    require("../../../assets/art/journey/chapter-03.jpg"),
    require("../../../assets/art/journey/chapter-04.jpg"),
    require("../../../assets/art/journey/chapter-05.jpg"),
    require("../../../assets/art/journey/chapter-06.jpg"),
    require("../../../assets/art/journey/chapter-07.jpg"),
    require("../../../assets/art/journey/chapter-08.jpg"),
    require("../../../assets/art/journey/chapter-09.jpg"),
    require("../../../assets/art/journey/chapter-10.jpg"),
    require("../../../assets/art/journey/chapter-11.jpg"),
    require("../../../assets/art/journey/chapter-12.jpg"),
    require("../../../assets/art/journey/chapter-13.jpg"),
    require("../../../assets/art/journey/chapter-14.jpg"),
    require("../../../assets/art/journey/chapter-15.jpg"),
  ],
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
