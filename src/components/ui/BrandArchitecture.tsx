import React from "react";
import { View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";
import { brandColors } from "../../theme/tokens";

/** Original architectural linework. Decorative only; no bitmap or animation. */
export function BrandArchitecture({ size = 116 }: { size?: number }) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size * 1.22 }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 120 146">
        <G fill="none" stroke={brandColors.softGold} strokeWidth="0.8">
          <Path
            d="M8 138V73C8 39 36 36 60 8C84 36 112 39 112 73V138Z"
            opacity="0.45"
          />
          <Path
            d="M15 138V75C15 46 39 43 60 18C81 43 105 46 105 75V138"
            opacity="0.22"
          />
          <Circle cx="60" cy="63" r="24" opacity="0.18" />
          <Path
            d="M67 44A18 18 0 1 0 78 70A18 18 0 0 1 67 44Z"
            fill={brandColors.softGold}
            stroke="none"
          />
          <Path
            d="M30 133V114H39V106C39 94 51 93 60 82C69 93 81 94 81 106V114H90V133 M25 133H95 M29 128H91 M47 128V115Q60 98 73 115V128"
            opacity="0.8"
          />
          <Path
            d="M22 122V94M18 98H26M20 94L22 87L24 94 M98 122V94M94 98H102M96 94L98 87L100 94"
            opacity="0.55"
          />
          <Path d="M60 2V6M56 4H64M3 143H117" opacity="0.6" />
        </G>
      </Svg>
    </View>
  );
}
