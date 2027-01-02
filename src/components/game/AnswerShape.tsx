import React from "react";
import Svg, { Path, Rect } from "react-native-svg";
import type { MeclisShape } from "../../theme/meclis";

/** Our own four shapes: star, crescent, dome and lantern. */
export function Shape({
  name,
  size = 32,
  color = "#FFFFFF",
}: {
  name: MeclisShape;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      {name === "star" && (
        <>
          <Rect x="13" y="13" width="38" height="38" fill={color} />
          <Rect
            x="13"
            y="13"
            width="38"
            height="38"
            fill={color}
            transform="rotate(45 32 32)"
          />
        </>
      )}
      {name === "crescent" && (
        <Path
          d="M44 8A27 27 0 1 0 57 44A22 22 0 0 1 44 8Z"
          transform="translate(3 0)"
          fill={color}
        />
      )}
      {name === "arch" && (
        <Path
          d="M10 58V34C10 21 24 18 32 5C40 18 54 21 54 34V58Z"
          fill={color}
        />
      )}
      {name === "lantern" && (
        <>
          <Path
            d="M32 4V12"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <Path
            d="M22 12H42L52 26L44 50H20L12 26Z M24 54H40V60H24Z"
            fill={color}
          />
        </>
      )}
    </Svg>
  );
}
