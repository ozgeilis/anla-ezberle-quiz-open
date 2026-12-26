import React from "react";
import { Platform } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { Icon, type IconName } from "../../components/ui";
export type StatIcon = IconName | "gamepad" | "flame";
/** Single-colour outline glyphs that match the Feather icon set. */
export function StatGlyph({
  name,
  color,
  size = 20,
}: {
  name: StatIcon;
  color: string;
  size?: number;
}) {
  const stroke = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };
  if (name === "gamepad")
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        accessible={Platform.OS === "web" ? undefined : false}
        aria-hidden
      >
        <Path
          d="M7 6h10c3 0 5 8 4 11-.5 2-3 2-5-1H8c-2 3-4.5 3-5 1C2 14 4 6 7 6Z"
          {...stroke}
        />
        <Path d="M8 9.5v4m-2-2h4" {...stroke} />
        <Circle cx={16} cy={10.5} r={1} fill={color} />
        <Circle cx={17.5} cy={13} r={1} fill={color} />
      </Svg>
    );
  if (name === "flame")
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        accessible={Platform.OS === "web" ? undefined : false}
        aria-hidden
      >
        <Path
          d="M12 2.5c1.5 4 4.5 5.5 5.5 9a6 6 0 0 1-11.5 3c-.8-2.6.6-5 2.5-6.5 0 2 .8 3 2 3.5C11 9 10 6 12 2.5Z"
          {...stroke}
        />
      </Svg>
    );
  return <Icon name={name} size={size} color={color} />;
}
