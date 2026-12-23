import React, { useEffect, useState } from "react";
import { Animated, Easing, View } from "react-native";
import { Txt, useReducedMotion } from "../../components/ui";
import { journeyStars } from "../../domain/journey/progress";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
import { JourneyStar } from "./JourneyIcons";

const FIRST_STAR_MS = 500;
const NEXT_STAR_MS = 620;
/** One star: fills from the bottom, then pops with a short burst of sparks. */
function RisingStar({
  size,
  earned,
  delay,
  still,
}: {
  size: number;
  earned: boolean;
  delay: number;
  still: boolean;
}) {
  const theme = useTheme();
  const [fill] = useState(() => new Animated.Value(still ? 1 : 0));
  const [pop] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    if (!earned) return;
    if (still) {
      fill.setValue(1);
      pop.setValue(1);
      return;
    }
    // The motion preference can settle after mount, so always restart from empty.
    fill.setValue(0);
    pop.setValue(0);
    // Height cannot use the native driver; both values stay on one driver.
    const run = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(fill, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }),
      Animated.timing(pop, {
        toValue: 1,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]);
    run.start();
    return () => run.stop();
  }, [delay, earned, fill, pop, still]);
  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: [
          {
            scale: pop.interpolate({
              inputRange: [0, 0.35, 0.7, 1],
              outputRange: [1, 1.28, 0.96, 1],
            }),
          },
        ],
      }}
    >
      <JourneyStar
        size={size}
        earned={false}
        outline="transparent"
        empty={theme.dark ? "#3A4A6E" : "#D3DAE9"}
      />
      {earned && (
        <Animated.View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: size,
            height: fill.interpolate({
              inputRange: [0, 1],
              outputRange: [0, size],
            }),
            overflow: "hidden",
          }}
        >
          <View style={{ position: "absolute", bottom: 0, left: 0 }}>
            <JourneyStar size={size} earned outline="transparent" />
          </View>
        </Animated.View>
      )}
      {earned &&
        !still &&
        Array.from({ length: 8 }, (_, i) => {
          const angle = (i / 8) * Math.PI * 2 + 0.3;
          const reach = (axis: number) =>
            pop.interpolate({
              inputRange: [0, 1],
              outputRange: [axis * size * 0.35, axis * size * 0.78],
            });
          return (
            <Animated.View
              key={i}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: size / 2 - 3.5,
                top: size / 2 - 3.5,
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: i % 2 ? "#FF7557" : "#FFC533",
                opacity: pop.interpolate({
                  inputRange: [0, 0.08, 0.6, 1],
                  outputRange: [0, 1, 0.9, 0],
                }),
                transform: [
                  { translateX: reach(Math.cos(angle)) },
                  { translateY: reach(Math.sin(angle)) },
                ],
              }}
            />
          );
        })}
    </Animated.View>
  );
}
export function JourneyResult({
  stage,
  correct,
}: {
  stage: number;
  correct: number;
}) {
  const { t } = useLanguage(),
    theme = useTheme(),
    reduced = useReducedMotion(),
    stars = journeyStars(correct);
  return (
    <View
      testID="journey-result"
      style={{ alignItems: "center", gap: 6, paddingBottom: 18 }}
    >
      <View
        accessible
        accessibilityLabel={t("journey.node", {
          stage,
          status: t(stars ? "journey.completed" : "journey.current"),
          stars,
        })}
        style={{ flexDirection: "row", gap: 6, alignItems: "flex-end" }}
      >
        {[1, 2, 3].map((n) => (
          <View
            key={n}
            style={{
              marginBottom: n === 2 ? 14 : 0,
              transform: [{ rotate: `${(n - 2) * 10}deg` }],
            }}
          >
            <RisingStar
              size={n === 2 ? 84 : 68}
              earned={n <= stars}
              still={reduced}
              delay={FIRST_STAR_MS + (n - 1) * NEXT_STAR_MS}
            />
          </View>
        ))}
      </View>
      <Txt
        face="display"
        size={44}
        weight="bold"
        color={theme.accent}
        tabular
        style={{ lineHeight: 52 }}
      >
        {correct} / 10
      </Txt>
    </View>
  );
}
