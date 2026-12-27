import React from "react";
import { Image, View } from "react-native";
import { SCENE_HEIGHT, SCENE_WIDTH } from "../../domain/journey/trail";
import { journeyArt } from "./JourneyArt";
/** One chapter's window of the painted world; road and scenery are one picture. */
export const JourneyScene = React.memo(function JourneyScene({
  chapter,
  scale,
  dark,
}: {
  chapter: number;
  scale: number;
  dark: boolean;
}) {
  // A hair taller than its place: neighbours overlap instead of leaving a line.
  const size = { width: SCENE_WIDTH * scale, height: SCENE_HEIGHT * scale + 1 };
  return (
    <View
      testID={`journey-scene-${chapter}`}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", ...size }}
    >
      <Image
        source={journeyArt.chapters[chapter - 1]}
        accessible={false}
        fadeDuration={0}
        style={size}
      />
      {dark && (
        <View
          style={{
            position: "absolute",
            ...size,
            backgroundColor: "rgba(16,24,66,0.24)",
          }}
        />
      )}
    </View>
  );
});
