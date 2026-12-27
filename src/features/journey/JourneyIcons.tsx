import React from "react";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

const hidden = { "aria-hidden": true, accessible: false } as const;
const STAR =
  "M32 5.5c1.9 0 3.5 1.1 4.3 2.8l5.6 11.9 13 1.7c4 .5 5.6 5.4 2.7 8.2l-9.5 9 2.4 12.9c.7 3.9-3.4 7-6.9 5.1L32 50.8l-11.6 6.3c-3.5 1.9-7.6-1.2-6.9-5.1l2.4-12.9-9.5-9c-2.9-2.8-1.3-7.7 2.7-8.2l13-1.7 5.6-11.9c.8-1.7 2.4-2.8 4.3-2.8z";
export function JourneyStar({
  size,
  earned,
  empty = "#D9DEEA",
  outline = "#FFFFFF",
}: {
  size: number;
  earned: boolean;
  empty?: string;
  outline?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" {...hidden}>
      <Path d={STAR} fill={outline} stroke={outline} strokeWidth={9} />
      <Path d={STAR} fill={earned ? "#FFC233" : empty} />
      {earned && (
        <>
          <Path
            d="M32 50.8l-11.6 6.3c-3.5 1.9-7.6-1.2-6.9-5.1l2.4-12.9c10 5.6 24 5 32.2-.2l2.4 13.1c.7 3.9-3.4 7-6.9 5.1z"
            fill="#F5A114"
          />
          <Path
            d="M29.5 12.5l-4.6 9.8c-.5 1-1.4 1.7-2.5 1.8l-8.2 1.1"
            stroke="#FFE59A"
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      )}
    </Svg>
  );
}
export function LockGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Path
        d="M7.5 11V7.8a4.5 4.5 0 0 1 9 0V11"
        stroke={color}
        strokeWidth={2.6}
        fill="none"
      />
      <Rect x={4} y={10} width={16} height={12} rx={3} fill={color} />
    </Svg>
  );
}
export function SummitGlyph({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" {...hidden}>
      <Path
        d="M23 19V6"
        stroke="#8A5A2B"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Path
        d="M24 6.5c4-2 7 1.6 11.5 0v8c-4.5 1.6-7.5-2-11.5 0z"
        fill="#FFB52E"
      />
      <Path d="M3 41l10-14c1-1.3 2.7-1.3 3.7 0L27 41z" fill="#3FAE93" />
      <Path
        d="M22 41l12-15c1-1.3 2.7-1.3 3.7 0L46 38c1 1.5.2 3-1.5 3z"
        fill="#2B9580"
      />
      <Path d="M9 41l12-20.500c.9-1.5 3.1-1.5 4 0L38 41z" fill="#0E8C86" />
      <Path
        d="M21 20.500c.9-1.5 3.1-1.5 4 0l4 6.3-3.3 2.2-2.7-2.6-2.8 2.6-3-1.800z"
        fill="#E9F8F4"
      />
    </Svg>
  );
}
export function CompassGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Circle
        cx={12}
        cy={12}
        r={9.6}
        stroke={color}
        strokeWidth={1.8}
        fill="none"
      />
      <Path d="M16.8 7.200l-3 6.6-6.6 3 3-6.600z" fill={color} />
      <Circle cx={12} cy={12} r={1.3} fill="#FFFFFF" />
    </Svg>
  );
}
export function TrailGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <G
        stroke={color}
        strokeWidth={1.9}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M6 20.500s-3.6-3.5-3.6-6.400a3.6 3.6 0 0 1 7.2 0C9.6 17 6 20.5 6 20.500z" />
        <Path d="M18 11.500s-3.6-3.5-3.6-6.400a3.6 3.6 0 0 1 7.2 0C21.6 8 18 11.5 18 11.500z" />
        <Path
          d="M10 20.500h5.500a3 3 0 0 0 2.5-3v-2"
          strokeDasharray="1.5 3.2"
        />
      </G>
      <Circle cx={6} cy={14} r={1.1} fill={color} />
      <Circle cx={18} cy={5} r={1.1} fill={color} />
    </Svg>
  );
}
export function TrophyGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <G
        stroke={color}
        strokeWidth={1.9}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M7 3.500h10v6.500a5 5 0 0 1-10 0z" />
        <Path d="M7 5.500H3.500V7A3.7 3.7 0 0 0 7.2 10.700M17 5.500h3.500V7a3.7 3.7 0 0 1-3.7 3.7" />
        <Path d="M12 15v3M8 20.500c0-1.5 1.5-2.5 4-2.500s4 1 4 2.500z" />
      </G>
    </Svg>
  );
}
