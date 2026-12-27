import React, { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useReducedMotion } from "../ui";

/** The question is read first, then its answers come in one after another. */
const FIRST = 170,
  STEP = 110,
  // Many small tiles share the time four answers take: the clock is running.
  LONGEST = 420;
export const arrivalDelay = (order: number, count = 4) =>
  FIRST + order * Math.min(STEP, LONGEST / Math.max(1, count - 1));

/**
 * Brings one thing in, once. Give it a new key for every question; without an
 * order it comes at once, as the question itself does.
 */
export function Arrive({
  order,
  count,
  style,
  children,
}: React.PropsWithChildren<{
  order?: number;
  count?: number;
  style?: StyleProp<ViewStyle>;
}>) {
  const reduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(reduced ? 1 : 0));
  const delay = order === undefined ? 0 : arrivalDelay(order, count);
  useEffect(() => {
    if (reduced) return value.setValue(1);
    const run = Animated.timing(value, {
      toValue: 1,
      delay,
      duration: 380,
      easing: Easing.out(Easing.back(1.6)),
      useNativeDriver: Platform.OS !== "web",
    });
    run.start();
    return () => run.stop();
  }, [value, delay, reduced]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: value.interpolate({
            inputRange: [0, 0.6],
            outputRange: [0, 1],
            extrapolate: "clamp",
          }),
          transform: [
            {
              translateY: value.interpolate({
                inputRange: [0, 1],
                outputRange: [order === undefined ? 14 : 34, 0],
              }),
            },
            {
              scale: value.interpolate({
                inputRange: [0, 1],
                outputRange: [order === undefined ? 0.97 : 0.88, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
