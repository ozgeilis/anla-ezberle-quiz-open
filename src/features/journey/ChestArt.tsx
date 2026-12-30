import React from "react";
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

/** The eight-pointed star of the game, as the chest's lock. */
const STAR =
  "M50 0L64.6 14.6H85.4V35.4L100 50L85.4 64.6V85.4H64.6L50 100L35.4 85.4H14.6V64.6L0 50L14.6 35.4V14.6H35.4Z";
export type ChestState = "locked" | "ready" | "open";
export function ChestArt({ size, state }: { size: number; state: ChestState }) {
  const open = state === "open";
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden
      accessible={false}
    >
      <Defs>
        <LinearGradient id="chestWood" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8E67FF" />
          <Stop offset="1" stopColor="#4B2AC2" />
        </LinearGradient>
        <LinearGradient id="chestLid" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#B49BFF" />
          <Stop offset="1" stopColor="#6B43EA" />
        </LinearGradient>
        <LinearGradient id="chestGold" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFE58A" />
          <Stop offset="0.5" stopColor="#FFC22E" />
          <Stop offset="1" stopColor="#E88F0C" />
        </LinearGradient>
        <LinearGradient id="chestInside" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2B1477" />
          <Stop offset="1" stopColor="#4A2AB0" />
        </LinearGradient>
        <RadialGradient id="chestGlow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FFFBE0" stopOpacity={1} />
          <Stop offset="0.55" stopColor="#FFE27A" stopOpacity={0.85} />
          <Stop offset="1" stopColor="#FFD23F" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={60} cy={110} rx={50} ry={7} fill="rgba(14,20,50,0.28)" />
      {open ? (
        <>
          <Path
            d="M14 54L9 22Q9 8 24 8H96Q111 8 111 22L106 54Z"
            fill="url(#chestGold)"
          />
          <Path
            d="M20 52L16 24Q16 15 26 15H94Q104 15 104 24L100 52Z"
            fill="url(#chestInside)"
          />
          <Ellipse cx={60} cy={54} rx={50} ry={24} fill="url(#chestGlow)" />
        </>
      ) : (
        <>
          <Path
            d="M10 58V42Q10 14 38 14H82Q110 14 110 42V58Z"
            fill="url(#chestLid)"
          />
          <Path
            d="M20 34Q24 21 40 21H62"
            stroke="#FFFFFF"
            strokeOpacity={0.55}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M24 58V20Q29 15 36 14V58ZM96 58V20Q91 15 84 14V58Z"
            fill="url(#chestGold)"
          />
        </>
      )}
      <Rect
        x={10}
        y={58}
        width={100}
        height={50}
        rx={9}
        fill="url(#chestWood)"
      />
      <Path d="M24 60H36V108H24ZM84 60H96V108H84Z" fill="url(#chestGold)" />
      <Path
        d="M40 82H80M40 95H80"
        stroke="#3A1FA3"
        strokeOpacity={0.45}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Rect
        x={7}
        y={53}
        width={106}
        height={12}
        rx={6}
        fill="url(#chestGold)"
      />
      <Path
        d="M14 56.500H70"
        stroke="#FFFFFF"
        strokeOpacity={0.6}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <G transform={`translate(43 ${open ? 58 : 46}) scale(0.34)`}>
        <Path d={STAR} fill="#FFF3C2" stroke="#D97F08" strokeWidth={9} />
        <Path
          d="M50 28a13 13 0 0 1 7 24v20H43V52a13 13 0 0 1 7-24z"
          fill="#6B3B00"
        />
      </G>
    </Svg>
  );
}
