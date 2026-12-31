import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import { Animated, Easing, View } from "react-native";
import { Icon, Txt, useReducedMotion } from "../../components/ui";
import { CHAPTER_SIZE, JOURNEY_SIZE } from "../../domain/journey/catalog";
import {
  CHEST_COUNT,
  chestEarned,
  chestOpened,
  chestPlace,
} from "../../domain/journey/chests";
import type { journeyProgress } from "../../domain/journey/progress";
import {
  chapterOf,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  stageStop,
} from "../../domain/journey/trail";
import type { StoredData } from "../../storage/schema";
import { ChestArt } from "../journey/ChestArt";
import { JourneyScene } from "../journey/JourneyScene";

/** The sign in the corner covers this much of the picture's top. */
const SIGN = 52;
/**
 * A window onto the real journey map, held over the player's own stop. It is a
 * picture only: the card around it is what opens the journey.
 */
export function HomeMap({
  width,
  height,
  data,
  progress: p,
}: {
  width: number;
  height: number;
  data: StoredData;
  progress: ReturnType<typeof journeyProgress>;
}) {
  const reduced = useReducedMotion();
  const [pulse] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return;
    const wave = (toValue: number) =>
      Animated.timing(pulse, {
        toValue,
        duration: 1100,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      });
    const loop = Animated.loop(Animated.sequence([wave(1), wave(0)]));
    loop.start();
    return () => {
      loop.stop();
      pulse.setValue(0);
    };
  }, [reduced, pulse]);
  const scale = width / SCENE_WIDTH,
    scene = SCENE_HEIGHT * scale;
  const chapter = chapterOf(p.unlocked),
    own = stageStop(p.unlocked).y * scale;
  // Regions join above and below; only the ends of the road stop the window.
  const top = Math.max(
    p.unlocked > JOURNEY_SIZE - CHAPTER_SIZE ? 0 : -scene,
    Math.min(
      own - (height + SIGN) / 2,
      chapter === 1 ? scene - height : Infinity,
    ),
  );
  const near = [chapter - 1, chapter, chapter + 1].filter(
    (n) => n >= 1 && n <= CHEST_COUNT,
  );
  const lift = (n: number) => (chapter - n) * scene - top;
  const seen = (y: number) => y > -40 && y < height + 40;
  const base = Math.max(30, Math.min(40, width * 0.095));
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      // The painted world keeps its sides in right-to-left languages too.
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width,
        height,
        direction: "ltr",
      }}
    >
      {near
        .filter((n) => lift(n) < height && lift(n) + scene > 0)
        .map((n) => (
          <View key={n} style={{ position: "absolute", left: 0, top: lift(n) }}>
            <JourneyScene chapter={n} scale={scale} dark={false} />
          </View>
        ))}
      {near.map((n) => {
        const spot = chestPlace(n),
          y = spot.y * scale + lift(n);
        if (!seen(y)) return null;
        return (
          <View
            key={n}
            style={{
              position: "absolute",
              left: spot.x * scale - base * 0.62,
              top: y - base * 0.62,
            }}
          >
            <ChestArt
              size={base * 1.24}
              state={
                chestOpened(data, n)
                  ? "open"
                  : chestEarned(n, p)
                    ? "ready"
                    : "locked"
              }
            />
          </View>
        );
      })}
      {near
        .flatMap((n) =>
          Array.from(
            { length: CHAPTER_SIZE },
            (_, i) => (n - 1) * CHAPTER_SIZE + i + 1,
          ),
        )
        .map((stage) => {
          const spot = stageStop(stage),
            x = spot.x * scale,
            y = spot.y * scale + lift(chapterOf(stage));
          if (!seen(y)) return null;
          const current = stage === p.unlocked && !p.finished,
            passed = p.finished || stage < p.unlocked;
          const size = current ? base * 1.5 : base;
          return (
            <Animated.View
              key={stage}
              style={{
                position: "absolute",
                left: x - size / 2,
                top: y - size / 2,
                width: size,
                height: size,
                zIndex: current ? 1 : 0,
                borderRadius: size,
                padding: current ? 4 : 2.5,
                backgroundColor: current ? "#FFF6D6" : "#FFFFFF",
                boxShadow: current
                  ? "0px 0px 0px 3px rgba(255,211,91,0.95), 0px 0px 18px 7px rgba(255,200,40,0.8)"
                  : "0px 3px 5px rgba(10,34,48,0.35)",
                transform: current
                  ? [
                      {
                        scale: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.09],
                        }),
                      },
                    ]
                  : [],
              }}
            >
              <LinearGradient
                colors={
                  passed || current
                    ? ["#0FA39D", "#006A72"]
                    : ["#FFFFFF", "#DDE2EE"]
                }
                style={{
                  flex: 1,
                  borderRadius: size,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {passed ? (
                  <Icon name="check" size={size * 0.46} color="#FFFFFF" />
                ) : (
                  <Txt
                    face="display"
                    size={size * (current ? 0.42 : 0.36)}
                    weight="bold"
                    color={current ? "#FFFFFF" : "#34405A"}
                    maxFontSizeMultiplier={1}
                    style={{ lineHeight: size * 0.5 }}
                  >
                    {stage}
                  </Txt>
                )}
              </LinearGradient>
            </Animated.View>
          );
        })}
    </View>
  );
}
