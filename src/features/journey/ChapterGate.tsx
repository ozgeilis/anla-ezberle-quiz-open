import React from "react";
import { View } from "react-native";
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { CompassGlyph, LockGlyph } from "./JourneyIcons";

/** Cloud height above and below the line where two landscapes meet. */
const UP = 120,
  DOWN = 130,
  WIDTH = 1024;
const puffs = [
  [70, 128, 150, 44],
  [300, 104, 190, 52],
  [560, 134, 210, 50],
  [800, 100, 180, 54],
  [980, 134, 150, 46],
] as const;
/** The road climbs through a bank of cloud from one chapter into the next. */
export const ChapterGate = React.memo(function ChapterGate({
  top,
  scale,
  title,
  locked,
}: {
  top: number;
  scale: number;
  title: string;
  locked: boolean;
}) {
  const theme = useTheme();
  const cloud = theme.dark ? "#26355E" : "#F4F8FF",
    ink = theme.dark ? "#DAD3FF" : "#4A3AA8";
  const height = (UP + DOWN) * scale;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: top - UP * scale,
        left: 0,
        width: WIDTH * scale,
        height,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={WIDTH * scale}
        height={height}
        viewBox={`0 0 ${WIDTH} ${UP + DOWN}`}
        style={{ position: "absolute" }}
        aria-hidden
      >
        <Defs>
          <LinearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={cloud} stopOpacity={0} />
            <Stop offset="0.38" stopColor={cloud} stopOpacity={1} />
            <Stop offset="0.6" stopColor={cloud} stopOpacity={1} />
            <Stop offset="1" stopColor={cloud} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={WIDTH} height={UP + DOWN} fill="url(#mist)" />
        {puffs.map(([x, y, rx, ry]) => (
          <Ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill={cloud} />
        ))}
      </Svg>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 16,
          minHeight: 38,
          borderRadius: 19,
          borderWidth: 1.5,
          borderColor: theme.dark ? "#8E78E6" : "#B9A9F5",
          backgroundColor: theme.dark ? "#37335F" : "#E7E1FF",
          boxShadow: "0px 3px 8px rgba(24,30,80,0.18)",
        }}
      >
        {locked ? (
          <LockGlyph size={16} color={ink} />
        ) : (
          <CompassGlyph size={20} color={ink} />
        )}
        <Txt size={14} weight="bold" color={ink} maxFontSizeMultiplier={1.3}>
          {title}
        </Txt>
      </View>
    </View>
  );
});
