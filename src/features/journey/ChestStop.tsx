import React, { useEffect, useState } from "react";
import { Animated, Easing, View } from "react-native";
import { Tap, Txt } from "../../components/ui";
import { ChestArt, type ChestState } from "./ChestArt";

/** A chest beside the road; an earned one hops until it is opened. */
export function ChestStop({
  chest,
  state,
  size,
  note,
  label,
  reduced,
  onPress,
}: {
  chest: number;
  state: ChestState;
  size: number;
  /** Written on the small plate below the chest. */
  note: string;
  label: string;
  reduced: boolean;
  onPress: () => void;
}) {
  const ready = state === "ready";
  const [hop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!ready || reduced) {
      hop.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(hop, {
          toValue: 1,
          duration: 900,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.delay(700),
        Animated.timing(hop, {
          toValue: 0,
          duration: 0,
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [ready, reduced, hop]);
  return (
    <Tap
      label={label}
      onPress={onPress}
      disabled={state === "open"}
      style={{ width: size, alignItems: "center", opacity: 1 }}
    >
      <View
        testID={`journey-chest-${chest}-${state}`}
        style={{ alignItems: "center" }}
      >
        <Animated.View
          style={{
            borderRadius: size,
            boxShadow: ready
              ? "0px 0px 26px 12px rgba(255,214,70,0.85)"
              : "none",
            transform: [
              {
                translateY: hop.interpolate({
                  inputRange: [0, 0.2, 0.4, 0.55, 0.7, 1],
                  outputRange: [0, -size * 0.2, 0, -size * 0.08, 0, 0],
                }),
              },
              {
                rotate: hop.interpolate({
                  inputRange: [0, 0.1, 0.2, 0.3, 0.4, 1],
                  outputRange: [
                    "0deg",
                    "-7deg",
                    "7deg",
                    "-5deg",
                    "0deg",
                    "0deg",
                  ],
                }),
              },
            ],
          }}
        >
          <ChestArt size={size} state={state} />
        </Animated.View>
        {state !== "open" && (
          <View
            style={{
              marginTop: -size * 0.26,
              paddingHorizontal: 9,
              paddingVertical: 2,
              borderRadius: 11,
              borderWidth: 2,
              borderColor: "#FFFFFF",
              backgroundColor: ready ? "#E8432E" : "#4A3AA8",
            }}
          >
            <Txt
              size={12}
              weight="heavy"
              color="#FFFFFF"
              tabular
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={{ lineHeight: 16 }}
            >
              {note}
            </Txt>
          </View>
        )}
      </View>
    </Tap>
  );
}
