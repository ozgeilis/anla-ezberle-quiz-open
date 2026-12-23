import React from "react";
import { Image, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  trailEdge,
  trailShadow,
  trailSurface,
} from "../../domain/journey/trail";
import { journeyArt } from "./JourneyArt";
import { BookStack } from "./JourneyIcons";
/** Landscape, trail and props share one coordinate space, so nothing drifts. */
export const JourneyScene = React.memo(function JourneyScene({
  scale,
  dark,
}: {
  scale: number;
  dark: boolean;
}) {
  const size = { width: SCENE_WIDTH * scale, height: SCENE_HEIGHT * scale };
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", ...size }}
    >
      <Image source={journeyArt.landscape} accessible={false} style={size} />
      <Svg
        {...size}
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        style={{ position: "absolute" }}
        aria-hidden
      >
        <Defs>
          <LinearGradient id="trail" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F6E7CB" />
            <Stop offset="1" stopColor="#FFF3DC" />
          </LinearGradient>
        </Defs>
        <Path d={trailShadow} fill="#12433A" opacity={0.3} />
        <Path d={trailEdge} fill="#B98F55" />
        <Path
          d={trailSurface}
          fill="url(#trail)"
          stroke="#FFFDF6"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </Svg>
      <View
        style={{ position: "absolute", left: 610 * scale, top: 1262 * scale }}
      >
        <BookStack width={300 * scale} />
      </View>
      {dark && (
        <View
          style={{
            position: "absolute",
            ...size,
            backgroundColor: "rgba(16,27,56,0.58)",
          }}
        />
      )}
    </View>
  );
});
