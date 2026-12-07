import React, { useId } from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Stop,
  Polygon,
  Path,
} from "react-native-svg";
import { Icon, Txt } from "../../components/ui";
import type { BadgeDefinition } from "../../domain/achievements/catalog";
import { badgeMetals } from "../../theme/collection";

/** One original engraved medallion family. Static vectors, no jewel bitmaps. */
export function BadgeArt({
  badge,
  size = 112,
  earned = false,
}: {
  badge: BadgeDefinition;
  size?: number;
  earned?: boolean;
}) {
  const uid = `seal${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const tier = badge.tier ?? (badge.group === "general" ? "gold" : "silver");
  const metal = badgeMetals[tier];
  const edge = earned ? metal.rim : "#A5B1A7";
  const face = earned ? "#124B3F" : "#E5E8E0";
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Defs>
          <LinearGradient id={`${uid}metal`} x1="0" y1="0" x2="1" y2="1">
            <Stop stopColor={earned ? metal.light : "#EEF0EA"} />
            <Stop offset="0.35" stopColor={edge} />
            <Stop offset="0.65" stopColor={earned ? metal.light : "#D7DDD4"} />
            <Stop offset="1" stopColor={earned ? metal.shade : "#A5B1A7"} />
          </LinearGradient>
        </Defs>
        <Path
          d="M40 83L34 111L49 104L60 115L66 89M63 89L74 114L83 102L98 107L85 80"
          fill={earned ? "#1B6150" : "#C4CEC2"}
          stroke={edge}
          strokeWidth="1"
        />
        <Polygon
          points="60,5 94,19 111,52 101,87 72,105 36,99 11,72 13,36 34,12"
          fill={`url(#${uid}metal)`}
        />
        <Circle
          cx="60"
          cy="55"
          r="42"
          fill={face}
          stroke={earned ? metal.light : "#D6DDD2"}
          strokeWidth="1.5"
        />
        <Circle
          cx="60"
          cy="55"
          r="36"
          fill="none"
          stroke={edge}
          strokeWidth="0.7"
        />
        <Path
          d="M31 50Q37 24 61 25M86 61Q78 84 55 85"
          fill="none"
          stroke={edge}
          strokeWidth="1.3"
        />
        <Path
          d="M60 15l3 5-3 5-3-5ZM100 55l-5 3-5-3 5-3ZM60 95l-3-5 3-5 3 5ZM20 55l5-3 5 3-5 3Z"
          fill={edge}
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          top: size * 0.29,
          left: 0,
          right: 0,
          alignItems: "center",
          gap: 0,
        }}
      >
        <Icon
          name={earned ? badge.icon : "lock"}
          size={size * 0.27}
          color={earned ? "#F7DF9D" : "#546454"}
        />
        {!!badge.tier && (
          <Txt
            size={Math.max(8, size * 0.075)}
            weight="bold"
            color={earned ? "#F7DF9D" : "#546454"}
          >
            {{ bronze: "I", silver: "II", gold: "III", diamond: "IV" }[tier]}
          </Txt>
        )}
      </View>
    </View>
  );
}
