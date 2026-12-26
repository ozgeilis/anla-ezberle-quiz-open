import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  View,
  useWindowDimensions,
} from "react-native";
import {
  Icon,
  Txt,
  useReducedMotion,
  type IconName,
} from "../../components/ui";
import { JourneyStar } from "../journey/JourneyIcons";

export type AnswerTone = "right" | "wrong" | "timeout" | "locked";
const looks: Record<
  AnswerTone,
  { icon: IconName; ink: string; fill: readonly [string, string] }
> = {
  right: { icon: "check", ink: "#06874F", fill: ["#0E9F66", "#056B43"] },
  wrong: { icon: "x", ink: "#D42E1D", fill: ["#EC4A36", "#BD2415"] },
  timeout: { icon: "clock", ink: "#B86800", fill: ["#3A4E80", "#1C2A4B"] },
  locked: { icon: "lock", ink: "#5231D6", fill: ["#7D5CFF", "#5231D6"] },
};
const native = Platform.OS !== "web";
const SHAKE = [0, 0.15, 0.35, 0.55, 0.75, 1];
const BADGE = 76;
/** Sparks leave the badge at fixed angles; nothing is random between renders. */
const sparks = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const reach = i % 2 ? 58 : 74;
  return {
    x: Math.cos(angle) * reach,
    y: Math.sin(angle) * reach,
    star: i % 2 === 0,
    color: ["#FFD23F", "#FFFFFF", "#7CF0BF"][i % 3]!,
  };
});

/** The reply to an answer. Mount it with a new key for every question. */
export function AnswerSplash({
  tone,
  title,
  points,
  reduced,
  inline = false,
}: {
  tone: AnswerTone;
  title: string;
  points?: string;
  /** From the parent: known before the splash mounts, so it never flickers. */
  reduced: boolean;
  /** In the page flow instead of over the bottom bar. */
  inline?: boolean;
}) {
  const look = looks[tone];
  const narrow = useWindowDimensions().width < 360;
  const [rise] = useState(() => new Animated.Value(reduced ? 1 : 0)),
    [pop] = useState(() => new Animated.Value(reduced ? 1 : 0)),
    [burst] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return;
    const run = Animated.parallel([
      Animated.spring(rise, {
        toValue: 1,
        speed: 22,
        bounciness: 7,
        useNativeDriver: native,
      }),
      Animated.sequence([
        Animated.delay(90),
        Animated.spring(pop, {
          toValue: 1,
          speed: 16,
          bounciness: 16,
          useNativeDriver: native,
        }),
      ]),
      Animated.sequence([
        Animated.delay(170),
        Animated.timing(burst, {
          toValue: 1,
          duration: tone === "right" ? 620 : 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: native,
        }),
      ]),
    ]);
    run.start();
    return () => run.stop();
  }, [reduced, rise, pop, burst, tone]);
  const jolt =
    tone === "wrong"
      ? burst.interpolate({
          inputRange: SHAKE,
          outputRange: [0, -11, 10, -7, 4, 0],
        })
      : 0;
  return (
    <Animated.View
      testID="answer-feedback"
      accessible
      // The quiz screen already announces its own answers.
      accessibilityLiveRegion={inline ? "polite" : "none"}
      accessibilityLabel={points ? `${title} ${points}` : title}
      style={[
        inline
          ? { marginTop: BADGE / 2 }
          : { position: "absolute", left: 0, right: 0, bottom: 0 },
        {
          pointerEvents: "none",
          opacity: rise.interpolate({
            inputRange: [0, 0.25, 1],
            outputRange: [0, 1, 1],
            extrapolate: "clamp",
          }),
          transform: [
            {
              translateY: rise.interpolate({
                inputRange: [0, 1],
                outputRange: [inline ? 24 : 130, 0],
              }),
            },
          ],
        },
      ]}
    >
      {/* The colour sits behind: on iOS a gradient clips whatever it holds. */}
      <LinearGradient
        colors={look.fill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          // The spring overshoots upwards; this keeps the bar below covered.
          bottom: inline ? 0 : -24,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          borderBottomLeftRadius: inline ? 28 : 0,
          borderBottomRightRadius: inline ? 28 : 0,
        }}
      />
      <View
        style={{
          minHeight: 92,
          paddingHorizontal: 18,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
        }}
      >
        <Animated.View
          style={{
            width: BADGE,
            height: BADGE,
            marginTop: -BADGE / 2,
            alignItems: "center",
            justifyContent: "center",
            transform: [{ translateX: jolt }],
          }}
        >
          {tone === "right" && !reduced && (
            <>
              <Animated.View
                style={{
                  position: "absolute",
                  width: BADGE,
                  height: BADGE,
                  borderRadius: BADGE / 2,
                  borderWidth: 5,
                  borderColor: "#5FE3AC",
                  opacity: burst.interpolate({
                    inputRange: [0, 0.1, 1],
                    outputRange: [0, 0.9, 0],
                  }),
                  transform: [
                    {
                      scale: burst.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.9, 1.9],
                      }),
                    },
                  ],
                }}
              />
              {sparks.map((spark, i) => (
                <Animated.View
                  key={i}
                  style={{
                    position: "absolute",
                    opacity: burst.interpolate({
                      inputRange: [0, 0.1, 0.65, 1],
                      outputRange: [0, 1, 1, 0],
                    }),
                    transform: [
                      {
                        translateX: burst.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, spark.x],
                        }),
                      },
                      {
                        translateY: burst.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, spark.y],
                        }),
                      },
                    ],
                  }}
                >
                  {spark.star ? (
                    <JourneyStar size={20} earned outline="transparent" />
                  ) : (
                    <View
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 5,
                        backgroundColor: spark.color,
                      }}
                    />
                  )}
                </Animated.View>
              ))}
            </>
          )}
          <Animated.View
            style={{
              width: BADGE,
              height: BADGE,
              borderRadius: BADGE / 2,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#FFFFFF",
              borderWidth: 5,
              borderColor: look.fill[0],
              boxShadow: "0px 6px 14px rgba(9, 20, 44, 0.28)",
              transform: [
                { scale: pop },
                {
                  rotate: pop.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      tone === "wrong" ? "90deg" : "-50deg",
                      "0deg",
                    ],
                  }),
                },
              ],
            }}
          >
            <Icon name={look.icon} size={42} color={look.ink} />
          </Animated.View>
        </Animated.View>
        <Animated.View
          style={{
            flex: 1,
            minWidth: 0,
            opacity: pop.interpolate({
              inputRange: [0, 0.6, 1],
              outputRange: [0, 1, 1],
              extrapolate: "clamp",
            }),
            transform: [{ translateX: jolt }],
          }}
        >
          <Txt
            face="display"
            size={narrow ? 21 : 27}
            weight="bold"
            color="#FFFFFF"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            maxFontSizeMultiplier={1.15}
            style={{ lineHeight: 42 }}
          >
            {title}
          </Txt>
        </Animated.View>
        {!!points && (
          <Animated.View
            style={{
              flexShrink: 0,
              borderRadius: 999,
              paddingHorizontal: 14,
              paddingVertical: 7,
              backgroundColor: "#FFD23F",
              transform: [{ scale: pop }],
            }}
          >
            <Txt
              size={narrow ? 14 : 16}
              weight="heavy"
              color="#4A2C00"
              tabular
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
            >
              {points}
            </Txt>
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

/** The answer itself reacts: the right one swells, a wrong pick shakes. */
export function AnswerMotion({
  tone,
  children,
}: React.PropsWithChildren<{ tone: "right" | "wrong" | null }>) {
  const reduced = useReducedMotion();
  const [move] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!tone || reduced) return;
    move.setValue(0);
    const run = Animated.timing(move, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.quad),
      useNativeDriver: native,
    });
    run.start();
    return () => run.stop();
  }, [tone, reduced, move]);
  return (
    <Animated.View
      style={{
        transform: [
          {
            translateX:
              tone === "wrong"
                ? move.interpolate({
                    inputRange: SHAKE,
                    outputRange: [0, -9, 8, -6, 3, 0],
                  })
                : 0,
          },
          {
            scale:
              tone === "right"
                ? move.interpolate({
                    inputRange: [0, 0.4, 1],
                    outputRange: [1, 1.035, 1],
                  })
                : 1,
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
