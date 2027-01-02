import React from "react";
import { View } from "react-native";
import { Txt } from "../../components/ui";
import { gateSide } from "../../domain/journey/trail";
import { useTheme } from "../../theme/tokens";
import { CompassGlyph, LockGlyph } from "./JourneyIcons";

const HEIGHT = 44;
/** A signpost beside the road where a new region begins. */
export const ChapterGate = React.memo(function ChapterGate({
  chapter,
  top,
  width,
  title,
  stages,
  locked,
}: {
  chapter: number;
  top: number;
  width: number;
  title: string;
  stages: string;
  locked: boolean;
}) {
  const theme = useTheme();
  const ink = theme.dark ? "#DAD3FF" : "#4A3AA8";
  return (
    <View
      testID={`journey-gate-${chapter}`}
      pointerEvents="none"
      style={{
        position: "absolute",
        // A little above the border: the last chapter's chest stands below it.
        top: top - HEIGHT * (width < 360 ? 1.45 : 0.85),
        [gateSide(chapter)]: 10,
        maxWidth: width * 0.56,
        minHeight: HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 12,
        paddingRight: 16,
        paddingVertical: 5,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: theme.dark ? "#8E78E6" : "#B9A9F5",
        backgroundColor: theme.dark ? "#37335F" : "#F3EFFF",
        boxShadow: "0px 4px 10px rgba(24,30,80,0.28)",
      }}
    >
      {locked ? (
        <LockGlyph size={17} color={ink} />
      ) : (
        <CompassGlyph size={22} color={ink} />
      )}
      <View style={{ flexShrink: 1 }}>
        <Txt
          size={14}
          weight="heavy"
          color={ink}
          maxFontSizeMultiplier={1.2}
          numberOfLines={2}
          style={{ lineHeight: 17 }}
        >
          {title}
        </Txt>
        <Txt
          size={12}
          weight="bold"
          color={ink}
          tabular
          maxFontSizeMultiplier={1.2}
          style={{ lineHeight: 15 }}
        >
          {stages}
        </Txt>
      </View>
    </View>
  );
});
