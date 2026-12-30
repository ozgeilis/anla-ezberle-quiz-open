import React from "react";
import { useWindowDimensions, View } from "react-native";
import { Icon, Tap, Txt, type IconName } from "../../components/ui";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import type { HomeSize } from "./size";

/** One small coloured way in; a row of these shares the width equally. */
export function HomeTile({
  title,
  label,
  note,
  icon,
  art,
  color,
  tone,
  room,
  crowded,
  testID,
  onPress,
}: {
  title: string;
  label: string;
  note?: string;
  icon?: IconName;
  art?: React.ReactNode;
  color?: string;
  tone: Parameters<typeof homeTile>[0];
  room: HomeSize;
  /** Four in the row instead of three: the words need smaller letters. */
  crowded?: boolean;
  testID?: string;
  onPress: () => void;
}) {
  const { width } = useWindowDimensions();
  const letters = !crowded ? 11 : width < 350 ? 9 : 10;
  const tight = room !== "large";
  const theme = useTheme(),
    tile = homeTile(tone, theme.dark),
    size = { small: 24, medium: 28, large: 34 }[room];
  return (
    <View testID={testID} style={{ flex: 1, minWidth: 0 }}>
      <Tap
        fill
        label={label}
        onPress={onPress}
        style={{
          flex: 1,
          minHeight: { small: 52, medium: 60, large: 74 }[room],
          paddingVertical: { small: 2, medium: 5, large: 8 }[room],
          paddingHorizontal: crowded ? 1 : 3,
          gap: tight ? 2 : 5,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          borderWidth: 1.5,
          borderColor: tile.edge,
          backgroundColor: tile.fill,
        }}
      >
        {art ?? (
          <View
            style={{
              width: size,
              height: size,
              borderRadius: 11,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: color,
            }}
          >
            {icon && <Icon name={icon} size={size * 0.54} color="#FFFFFF" />}
          </View>
        )}
        <Txt
          size={letters}
          weight="bold"
          maxFontSizeMultiplier={1.15}
          numberOfLines={note ? 1 : 2}
          color={tile.ink}
          style={{ textAlign: "center", lineHeight: 13 }}
        >
          {title}
        </Txt>
        {!!note && (
          <Txt
            size={10}
            weight="semibold"
            maxFontSizeMultiplier={1.15}
            numberOfLines={1}
            color={tile.ink}
            style={{ textAlign: "center", lineHeight: 12 }}
          >
            {note}
          </Txt>
        )}
      </Tap>
    </View>
  );
}
