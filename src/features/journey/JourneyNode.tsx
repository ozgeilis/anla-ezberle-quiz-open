import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Animated, View } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import type { StageActivity } from "../../domain/journey/activities";
import { activityLook } from "./ActivityAnswer";
import { JourneyStar, LockGlyph } from "./JourneyIcons";

const SLATE = "#34405A";
export type NodeState = "completed" | "current" | "locked";
export function JourneyNode({
  stage,
  state,
  stars,
  selected,
  size: base,
  activity,
  label,
  hint,
  hintShift = 0,
  pop,
  onPress,
}: {
  stage: number;
  state: NodeState;
  stars: number;
  selected: boolean;
  size: number;
  activity: StageActivity;
  label: string;
  hint: string;
  /** Moves the callout away from the neighbouring stop; the pointer stays put. */
  hintShift?: number;
  /** Scale of a stop that has just been unlocked. */
  pop?: Animated.Value;
  onPress: () => void;
}) {
  const theme = useTheme();
  const current = state === "current",
    locked = state === "locked";
  const size = Math.round(current ? base * 1.28 : base);
  const ring = current ? 5 : 3.5;
  const star = Math.round(base * 0.36);
  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: pop ? [{ scale: pop }] : [],
      }}
    >
      <Tap
        label={label}
        disabled={locked}
        selected={selected}
        onPress={onPress}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          padding: ring,
          opacity: 1,
          backgroundColor: locked
            ? "#8791A8"
            : selected && !current
              ? "#FFD35B"
              : current
                ? "#FFF6D6"
                : "#FFFFFF",
          boxShadow: current
            ? "0px 0px 0px 3px rgba(255,211,91,0.95), 0px 0px 20px 7px rgba(255,200,40,0.8)"
            : "0px 3px 5px rgba(10,34,48,0.38)",
        }}
      >
        <LinearGradient
          colors={locked ? ["#FFFFFF", "#DDE2EE"] : ["#0FA39D", "#006A72"]}
          style={{
            flex: 1,
            borderRadius: size / 2,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Txt
            face="display"
            size={Math.round(size * (locked ? 0.33 : 0.41))}
            weight="bold"
            maxFontSizeMultiplier={1}
            color={locked ? SLATE : "#FFFFFF"}
            style={{ lineHeight: Math.round(size * (locked ? 0.38 : 0.48)) }}
          >
            {stage}
          </Txt>
          {locked && <LockGlyph size={Math.round(size * 0.23)} color={SLATE} />}
        </LinearGradient>
      </Tap>
      {activity !== "quiz" && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: -base * 0.14,
            top: -base * 0.1,
            width: base * 0.44,
            height: base * 0.44,
            borderRadius: base,
            borderWidth: 2,
            borderColor: "#FFFFFF",
            backgroundColor: activityLook[activity].color,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon
            name={activityLook[activity].icon}
            size={Math.round(base * 0.23)}
            color="#FFFFFF"
          />
        </View>
      )}
      {state === "completed" && (
        <>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              right: -base * 0.12,
              top: -base * 0.1,
              width: base * 0.4,
              height: base * 0.4,
              borderRadius: base,
              borderWidth: 2,
              borderColor: "#FFFFFF",
              backgroundColor: "#FFCB45",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="check" size={Math.round(base * 0.22)} color="#3B2F0C" />
          </View>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: -base * 0.2,
              right: -base * 0.2,
              bottom: -star * 0.62,
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            {[1, 2, 3].map((n) => (
              <View key={n} style={{ marginTop: n === 2 ? star * 0.16 : 0 }}>
                <JourneyStar size={star} earned={n <= stars} />
              </View>
            ))}
          </View>
        </>
      )}
      {current && (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            position: "absolute",
            bottom: size + 7,
            left: size / 2 - 90,
            width: 180,
            alignItems: "center",
          }}
        >
          <View
            style={{
              paddingHorizontal: 14,
              paddingVertical: 5,
              borderRadius: 14,
              backgroundColor: "#FFE9A8",
              borderWidth: 1.5,
              borderColor: "#F3C23F",
              transform: [{ translateX: hintShift }],
              boxShadow: "0px 3px 6px rgba(24,48,66,0.18)",
            }}
          >
            <Txt
              size={13}
              weight="bold"
              color={theme.dark ? "#1C2940" : theme.text}
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
            >
              {hint}
            </Txt>
          </View>
          <View
            style={{
              width: 11,
              height: 11,
              marginTop: -6.5,
              backgroundColor: "#FFE9A8",
              borderRightWidth: 1.5,
              borderBottomWidth: 1.5,
              borderColor: "#F3C23F",
              transform: [{ rotate: "45deg" }],
            }}
          />
        </View>
      )}
    </Animated.View>
  );
}
