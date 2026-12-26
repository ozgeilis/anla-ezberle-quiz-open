import React, { useEffect, useEffectEvent, useMemo, useState } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { CHAPTER_SIZE } from "../../domain/journey/catalog";
import { trailBetween, trailStops } from "../../domain/journey/trail";
import { useSound } from "../audio/SoundProvider";
import { JourneyStar } from "./JourneyIcons";

const rays = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  return { x: Math.cos(angle), y: Math.sin(angle), star: i % 2 === 0 };
});
const tween = (value: Animated.Value, duration: number, delay = 0) =>
  Animated.timing(value, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.inOut(Easing.quad),
    useNativeDriver: false,
  });
/**
 * A star walks the road from the finished stop to the next one, its lock
 * rattles, springs open and falls away. `onOpen` then turns the stop on.
 */
export function StageUnlock({
  stage,
  scale,
  size,
  reduced,
  onOpen,
}: {
  /** The stop being unlocked, or null once it is open. */
  stage: number | null;
  scale: number;
  size: number;
  reduced: boolean;
  onOpen: () => void;
}) {
  const { play } = useSound();
  // Keeps drawing the burst after the stop itself has opened.
  const [target] = useState(stage);
  const [walk] = useState(() => new Animated.Value(0)),
    [lock] = useState(() => new Animated.Value(0)),
    [rattle] = useState(() => new Animated.Value(0)),
    [shackle] = useState(() => new Animated.Value(0)),
    [burst] = useState(() => new Animated.Value(0));
  const open = useEffectEvent(() => {
    play("levelUp");
    onOpen();
  });
  useEffect(() => {
    if (target === null) return;
    // Reduced motion is known a moment after mounting; wait for that answer.
    if (reduced) {
      const quick = setTimeout(open, 700);
      return () => clearTimeout(quick);
    }
    const first = Animated.sequence([
      tween(walk, 850, 350),
      tween(lock, 220),
      tween(rattle, 460),
      tween(shackle, 260),
    ]);
    const second = tween(burst, 800);
    first.start(({ finished }) => {
      if (!finished) return;
      open();
      second.start();
    });
    return () => {
      first.stop();
      second.stop();
    };
  }, [target, reduced, walk, lock, rattle, shackle, burst]);
  const index = target === null ? 0 : (target - 1) % CHAPTER_SIZE;
  const road = useMemo(
    () => (index ? trailBetween(index, index + 1) : null),
    [index],
  );
  if (target === null || reduced) return null;
  const end = trailStops[index]!;
  const steps = road?.map((_, i) => i / (road.length - 1));
  const along = (axis: "x" | "y") =>
    walk.interpolate({
      inputRange: steps!,
      outputRange: road!.map((point) => point[axis] * scale),
    });
  const badge = size * 1.24;
  const box = { position: "absolute", pointerEvents: "none" } as const;
  return (
    <>
      {road && (
        <Animated.View
          style={{
            ...box,
            left: -size * 0.32,
            top: -size * 0.32,
            opacity: walk.interpolate({
              inputRange: [0, 0.08, 0.92, 1],
              outputRange: [0, 1, 1, 0],
            }),
            transform: [{ translateX: along("x") }, { translateY: along("y") }],
          }}
        >
          <View
            style={{
              width: size * 0.64,
              height: size * 0.64,
              borderRadius: size,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#FFF6D6",
              boxShadow: "0px 0px 18px 8px rgba(255,205,60,0.9)",
            }}
          >
            <JourneyStar size={size * 0.5} earned outline="transparent" />
          </View>
        </Animated.View>
      )}
      <View
        testID="stage-unlock"
        style={{
          ...box,
          left: end.x * scale - badge / 2,
          top: end.y * scale - badge / 2,
          width: badge,
          height: badge,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Animated.View
          style={{
            position: "absolute",
            width: badge,
            height: badge,
            borderRadius: badge,
            borderWidth: 6,
            borderColor: "#FFD23F",
            opacity: burst.interpolate({
              inputRange: [0, 0.05, 1],
              outputRange: [0, 1, 0],
            }),
            transform: [
              {
                scale: burst.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 2.3],
                }),
              },
            ],
          }}
        />
        {rays.map((ray, i) => {
          const reach = size * (ray.star ? 1.45 : 1.1);
          return (
            <Animated.View
              key={i}
              style={{
                position: "absolute",
                opacity: burst.interpolate({
                  inputRange: [0, 0.05, 0.6, 1],
                  outputRange: [0, 1, 1, 0],
                }),
                transform: [
                  {
                    translateX: burst.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, ray.x * reach],
                    }),
                  },
                  {
                    translateY: burst.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, ray.y * reach],
                    }),
                  },
                ],
              }}
            >
              {ray.star ? (
                <JourneyStar size={size * 0.34} earned outline="transparent" />
              ) : (
                <View
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 5,
                    backgroundColor: i % 4 === 1 ? "#FF7A5C" : "#25C7B7",
                  }}
                />
              )}
            </Animated.View>
          );
        })}
        <Animated.View
          style={{
            width: badge,
            height: badge,
            borderRadius: badge,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFFFFF",
            borderWidth: 4,
            borderColor: "#FFD23F",
            boxShadow: "0px 6px 16px rgba(10,34,48,0.4)",
            opacity: Animated.multiply(
              lock,
              burst.interpolate({
                inputRange: [0, 0.35],
                outputRange: [1, 0],
                extrapolate: "clamp",
              }),
            ),
            transform: [
              {
                translateX: rattle.interpolate({
                  inputRange: [0, 0.15, 0.32, 0.5, 0.68, 0.85, 1],
                  outputRange: [0, -7, 7, -6, 5, -3, 0],
                }),
              },
              {
                translateY: burst.interpolate({
                  inputRange: [0, 0.35],
                  outputRange: [0, size * 0.7],
                  extrapolate: "clamp",
                }),
              },
              {
                scale: lock.interpolate({
                  inputRange: [0, 0.7, 1],
                  outputRange: [0.4, 1.16, 1],
                }),
              },
            ],
          }}
        >
          <Animated.View
            style={{
              position: "absolute",
              transformOrigin: "78% 90%",
              top: badge * 0.17,
              transform: [
                {
                  translateY: shackle.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0, -badge * 0.09, -badge * 0.09],
                  }),
                },
                {
                  rotate: shackle.interpolate({
                    inputRange: [0, 0.45, 1],
                    outputRange: ["0deg", "0deg", "34deg"],
                  }),
                },
              ],
            }}
          >
            <Svg width={badge * 0.4} height={badge * 0.4} viewBox="0 0 24 24">
              <Path
                d="M4.500 23V10.500a7.500 7.500 0 0 1 15 0V23"
                stroke="#6B7893"
                strokeWidth={4}
                fill="none"
              />
            </Svg>
          </Animated.View>
          <Svg
            width={badge * 0.52}
            height={badge * 0.4}
            viewBox="0 0 26 20"
            style={{ position: "absolute", top: badge * 0.46 }}
          >
            <Rect width={26} height={20} rx={5} fill="#FFC533" />
            <Path
              d="M13 6a2.600 2.600 0 0 1 1.400 4.800V14h-2.800v-3.200A2.600 2.600 0 0 1 13 6z"
              fill="#6B4700"
            />
          </Svg>
        </Animated.View>
      </View>
    </>
  );
}
