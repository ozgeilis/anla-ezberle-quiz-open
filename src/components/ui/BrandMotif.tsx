import React from "react";
import { View } from "react-native";
import Svg, { Circle, Path, G } from "react-native-svg";
/** Original geometric ornament; no imported illustration or competitor assets. */
export function BrandMotif({ color = "#F7DF9D" }: { color?: string }) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      aria-hidden
      style={{ position: "absolute", inset: 0, overflow: "hidden" }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 500 260"
        preserveAspectRatio="xMaxYMid slice"
      >
        <G fill="none" stroke={color} strokeWidth="1" opacity={0.12}>
          {[0, 1, 2].map((i) => (
            <G key={i} transform={`translate(${340 + i * 65},${45 + i * 55})`}>
              <Circle r="70" />
              <Circle r="52" />
              <Path d="M0 -70 L20 -20 L70 0 L20 20 L0 70 L-20 20 L-70 0 L-20 -20 Z" />
              <Path d="M-50 -50 L0 -28 L50 -50 L28 0 L50 50 L0 28 L-50 50 L-28 0 Z" />
            </G>
          ))}
        </G>
      </Svg>
    </View>
  );
}
