import React from "react";
import { View } from "react-native";
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import { Icon, Txt } from "../../components/ui";
import type { BadgeDefinition } from "../../domain/achievements/catalog";
import { useTheme } from "../../theme/tokens";
import { StatGlyph } from "../profile/StatGlyph";

/** Outlines on a 100 × 100 sheet; strokes round every corner. */
const ring = (points: number, outer: number, inner: number, turn = 0) =>
  "M" +
  Array.from({ length: points * 2 }, (_, i) => {
    const angle = ((i / (points * 2)) * 360 + turn - 90) * (Math.PI / 180),
      r = i % 2 ? inner : outer;
    return `${(50 + Math.cos(angle) * r).toFixed(1)} ${(50 + Math.sin(angle) * r).toFixed(1)}`;
  }).join("L") +
  "Z";
const shapes = {
  shield: "M50 10L84 20V50C84 70 68 83 50 91C32 83 16 70 16 50V20Z",
  star: ring(8, 42, 33),
  flower: ring(12, 42, 37),
  hexagon: ring(3, 42, 42),
  drop: "M50 8C58 24 84 34 84 58A34 34 0 0 1 16 58C16 34 42 24 50 8Z",
  tile: "M20 14H80Q86 14 86 20V80Q86 86 80 86H20Q14 86 14 80V20Q14 14 20 14Z",
  round: "M50 10A40 40 0 1 1 49.900 10Z",
  arch: "M16 88V46C16 28 34 18 50 8C66 18 84 28 84 46V88Z",
  book: "M12 22Q32 14 50 24Q68 14 88 22V80Q68 72 50 82Q32 72 12 80Z",
} as const;
function outline(badge: BadgeDefinition): keyof typeof shapes {
  switch (badge.requirements[0]!.metric) {
    case "stages":
      return "shield";
    case "stars":
      return "star";
    case "flawless":
      return "flower";
    case "questDays":
      return "hexagon";
    case "streak":
      return "drop";
    case "word":
    case "blank":
    case "truefalse":
    case "puzzle":
      return "tile";
  }
  return badge.group === "seasonal"
    ? "arch"
    : badge.group === "social"
      ? "hexagon"
      : badge.group === "category"
        ? "book"
        : "round";
}
const mix = (hex: string, to: number, amount: number) =>
  "#" +
  [1, 3, 5]
    .map((i) => {
      const from = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(from + (to - from) * amount)
        .toString(16)
        .padStart(2, "0");
    })
    .join("");
/** Every award has its own medal: shape by kind, colour, symbol and number. */
export function BadgeArt({
  badge,
  size = 112,
  earned = false,
}: {
  badge: BadgeDefinition;
  size?: number;
  earned?: boolean;
}) {
  const t = useTheme();
  const shape = outline(badge),
    path = shapes[shape];
  const face = earned ? badge.color : t.dark ? "#4A5875" : "#A9B3C9";
  const rim = earned
    ? (["#FFF0A8", "#F2B01E", "#A86400"] as const)
    : t.dark
      ? (["#6F7F9F", "#56658A", "#2E3A57"] as const)
      : (["#F4F6FB", "#CDD5E4", "#8C98B3"] as const);
  const goal = badge.requirements[0]!;
  // Mastery and seasonal sets have several goals and show their symbol alone.
  const number =
    badge.requirements.length === 1 && goal.target >= 3 && shape !== "tile"
      ? goal.target
      : null;
  const id = `medal-${badge.id}-${earned ? 1 : 0}-${t.dark ? 1 : 0}`;
  const icon = (at: number) =>
    badge.icon === "flame" ? (
      <StatGlyph name="flame" size={at} color="#FFFFFF" />
    ) : (
      <Icon name={badge.icon} size={at} color="#FFFFFF" />
    );
  const inner = (scale: number, dy = 0) =>
    `translate(${50 - 50 * scale} ${50 - 50 * scale + dy}) scale(${scale})`;
  return (
    <View
      accessible={false}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
        <Defs>
          <LinearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={rim[0]} />
            <Stop offset="1" stopColor={rim[1]} />
          </LinearGradient>
          <LinearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={mix(face, 255, 0.24)} />
            <Stop offset="1" stopColor={mix(face, 0, 0.16)} />
          </LinearGradient>
        </Defs>
        <G strokeLinejoin="round" strokeWidth={6}>
          <Path
            d={path}
            transform={inner(0.98, 4)}
            fill={rim[2]}
            stroke={rim[2]}
          />
          <Path
            d={path}
            transform={inner(0.98)}
            fill={`url(#${id}-rim)`}
            stroke={rim[1]}
          />
          <Path
            d={path}
            transform={inner(0.78)}
            fill={`url(#${id}-face)`}
            stroke={mix(face, 0, 0.2)}
          />
        </G>
        <Ellipse
          cx={38}
          cy={31}
          rx={15}
          ry={6}
          fill="#FFFFFF"
          opacity={earned ? 0.3 : 0.18}
          transform="rotate(-24 38 31)"
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          top: size * (shape === "drop" || shape === "arch" ? 0.12 : 0),
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {number ? (
          <>
            {icon(size * 0.2)}
            <Txt
              size={size * (number >= 100 ? 0.25 : 0.32)}
              face="display"
              weight="bold"
              color="#FFFFFF"
              maxFontSizeMultiplier={1}
              style={{ lineHeight: size * 0.35, textAlign: "center" }}
            >
              {number}
            </Txt>
          </>
        ) : (
          icon(size * 0.38)
        )}
      </View>
      {!earned && (
        <View
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            width: Math.max(18, size * 0.28),
            height: Math.max(18, size * 0.28),
            borderRadius: size,
            borderWidth: 2,
            borderColor: t.card,
            backgroundColor: "#34405A",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="lock" size={Math.max(9, size * 0.14)} color="#FFFFFF" />
        </View>
      )}
      {!!badge.tier && (
        <View
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            paddingHorizontal: 6,
            borderRadius: 8,
            backgroundColor: earned ? "#FFD23F" : "#34405A",
          }}
        >
          <Txt
            size={10}
            weight="heavy"
            color={earned ? "#4A2C00" : "#FFFFFF"}
            maxFontSizeMultiplier={1}
          >
            {
              { bronze: "I", silver: "II", gold: "III", diamond: "IV" }[
                badge.tier
              ]
            }
          </Txt>
        </View>
      )}
    </View>
  );
}
