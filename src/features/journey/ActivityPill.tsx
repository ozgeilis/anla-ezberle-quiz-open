import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { useWindowDimensions } from "react-native";
import { Icon, Txt } from "../../components/ui";
import type { StageActivity } from "../../domain/journey/activities";
import { activityLook } from "./ActivityAnswer";
/** The game's name on its own colour, with its own icon. */
export function ActivityPill({
  activity,
  label,
  small = false,
}: {
  activity: StageActivity;
  label: string;
  small?: boolean;
}) {
  const look = activityLook[activity];
  // Narrow phones still show the whole name.
  const { width } = useWindowDimensions();
  const narrow = !small && width < 400;
  return (
    <LinearGradient
      colors={[look.light, look.color]}
      style={{
        maxWidth: "100%",
        alignSelf: small ? "flex-start" : "center",
        flexDirection: "row",
        alignItems: "center",
        gap: small || narrow ? 6 : 8,
        minHeight: small ? 28 : 40,
        paddingHorizontal: small ? 11 : narrow ? 10 : 16,
        borderRadius: 20,
        boxShadow: small ? "none" : "0px 4px 10px rgba(20, 24, 70, 0.22)",
      }}
    >
      {!small && <Icon name={look.icon} size={18} color="#FFFFFF" />}
      <Txt
        size={small || width < 360 ? 13 : narrow ? 14 : 16}
        weight="bold"
        color="#FFFFFF"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        maxFontSizeMultiplier={1.3}
        style={{ flexShrink: 1 }}
      >
        {label}
      </Txt>
    </LinearGradient>
  );
}
