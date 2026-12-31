import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { useWindowDimensions, View } from "react-native";
import { Icon, Tap, Txt, type IconName } from "../../components/ui";
import { homeButton, type HomeButtonTone } from "../../theme/palette";
import type { HomeSize } from "./size";

/** A solid game button with a thick lower edge; a row shares the width equally. */
export function HomeTile({
  title,
  label,
  note,
  icon,
  art,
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
  tone: HomeButtonTone;
  room: HomeSize;
  /** Four in the row instead of three: the words need smaller letters. */
  crowded?: boolean;
  testID?: string;
  onPress: () => void;
}) {
  const { width } = useWindowDimensions();
  const letters = crowded
    ? width < 350
      ? 9
      : 10
    : width < 350
      ? 11
      : { small: 12, medium: 13, large: width < 410 ? 13 : 14 }[room];
  const look = homeButton[tone],
    size = { small: 28, medium: 36, large: 48 }[room];
  return (
    <View
      testID={testID}
      style={{
        flex: 1,
        minWidth: 0,
        // The darker layer below shows as the button's edge.
        paddingBottom: 4,
        borderRadius: 18,
        backgroundColor: look.edge,
        boxShadow: "0px 4px 10px rgba(16,24,66,0.22)",
      }}
    >
      <Tap
        fill
        label={label}
        onPress={onPress}
        style={{ flex: 1, borderRadius: 18, overflow: "hidden" }}
      >
        <LinearGradient
          colors={look.fill}
          style={{
            flex: 1,
            minHeight: { small: 64, medium: 82, large: 112 }[room],
            paddingVertical: { small: 3, medium: 5, large: 8 }[room],
            paddingHorizontal: crowded
              ? 2
              : room === "large" && width >= 410
                ? 8
                : 4,
            gap: room === "large" ? 6 : 3,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size * 0.32,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#FFFFFF",
            }}
          >
            {art ?? (
              <Icon
                name={icon ?? "star"}
                size={size * 0.58}
                color={look.symbol}
              />
            )}
          </View>
          <Txt
            size={letters}
            weight="heavy"
            maxFontSizeMultiplier={1.15}
            numberOfLines={note ? 1 : 2}
            color={look.ink}
            style={{ textAlign: "center", lineHeight: letters + 3 }}
          >
            {title}
          </Txt>
          {!!note && (
            <Txt
              size={letters - 1}
              weight="bold"
              maxFontSizeMultiplier={1.15}
              numberOfLines={1}
              color={look.ink}
              style={{ textAlign: "center", lineHeight: letters + 1 }}
            >
              {note}
            </Txt>
          )}
        </LinearGradient>
      </Tap>
    </View>
  );
}
