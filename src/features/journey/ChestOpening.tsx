import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useEffectEvent, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  View,
  useWindowDimensions,
} from "react-native";
import { Button, Icon, Txt } from "../../components/ui";
import { chestHints } from "../../domain/journey/chests";
import { CHAPTER_SIZE } from "../../domain/journey/catalog";
import { useLanguage } from "../../localization/LanguageProvider";
import { useSound } from "../audio/SoundProvider";
import { ChestArt } from "./ChestArt";
import { JourneyStar } from "./JourneyIcons";

const sparks = Array.from({ length: 18 }, (_, i) => {
  // A fan upwards out of the chest, long and short throws taking turns.
  const angle = Math.PI * (0.06 + (0.88 * i) / 17);
  const reach = i % 2 ? 165 : 115;
  return {
    x: -Math.cos(angle) * reach,
    y: -Math.sin(angle) * reach,
    kind: i % 3,
  };
});
const move = (
  value: Animated.Value,
  duration: number,
  easing = Easing.linear,
) =>
  Animated.timing(value, {
    toValue: 1,
    duration,
    easing,
    useNativeDriver: false,
  });
/** The chest shakes, springs open and shows what was inside. */
export function ChestOpening({
  chest,
  reduced,
  onClose,
}: {
  chest: number;
  reduced: boolean;
  onClose: () => void;
}) {
  const { t } = useLanguage(),
    { play } = useSound();
  const { width, height } = useWindowDimensions();
  const size = Math.min(210, width * 0.56, height * 0.32);
  const [open, setOpen] = useState(false);
  const [shake] = useState(() => new Animated.Value(0)),
    [burst] = useState(() => new Animated.Value(0)),
    [prize] = useState(() => new Animated.Value(0));
  const spring = useEffectEvent(() => {
    setOpen(true);
    play("perfect", `chest:${chest}`);
  });
  useEffect(() => {
    if (reduced) {
      const quick = setTimeout(() => {
        spring();
        prize.setValue(1);
      }, 300);
      return () => clearTimeout(quick);
    }
    const first = Animated.sequence([Animated.delay(350), move(shake, 950)]);
    const second = Animated.parallel([
      move(burst, 1100, Easing.out(Easing.cubic)),
      Animated.sequence([
        Animated.delay(250),
        Animated.spring(prize, {
          toValue: 1,
          speed: 8,
          bounciness: 14,
          useNativeDriver: false,
        }),
      ]),
    ]);
    first.start(({ finished }) => {
      if (!finished) return;
      spring();
      second.start();
    });
    return () => {
      first.stop();
      second.stop();
    };
  }, [reduced, shake, burst, prize]);
  const count = chestHints(chest);
  return (
    <Modal
      visible
      transparent
      animationType={reduced ? "none" : "fade"}
      onRequestClose={open ? onClose : () => undefined}
    >
      <LinearGradient
        colors={["rgba(64,34,170,0.97)", "rgba(24,12,84,0.98)"]}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          gap: 18,
        }}
      >
        <View
          testID="chest-opening"
          accessibilityViewIsModal
          style={{
            alignItems: "center",
            gap: 18,
            width: "100%",
            maxWidth: 420,
          }}
        >
          <Txt
            size={26}
            face="display"
            weight="bold"
            color="#FFFFFF"
            accessibilityRole="header"
            style={{ textAlign: "center" }}
          >
            {t("chest.title", { stage: chest * CHAPTER_SIZE })}
          </Txt>
          <View
            style={{
              width: size,
              height: size,
              marginTop: size * 0.45,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                width: size * 0.5,
                height: size * 0.5,
                borderRadius: size,
                boxShadow: "0px 0px 70px 60px rgba(255,214,70,0.55)",
                opacity: reduced ? (open ? 1 : 0) : burst,
              }}
            />
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: shake.interpolate({
                      inputRange: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1],
                      outputRange: [
                        "0deg",
                        "-4deg",
                        "4deg",
                        "-7deg",
                        "7deg",
                        "-9deg",
                        "9deg",
                        "0deg",
                      ],
                    }),
                  },
                  {
                    scale: burst.interpolate({
                      inputRange: [0, 0.15, 0.4, 1],
                      outputRange: [1, 1.16, 0.97, 1],
                    }),
                  },
                ],
              }}
            >
              <ChestArt size={size} state={open ? "open" : "ready"} />
            </Animated.View>
            {!reduced &&
              sparks.map((spark, i) => (
                <Animated.View
                  key={i}
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    opacity: burst.interpolate({
                      inputRange: [0, 0.05, 0.65, 1],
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
                          inputRange: [0, 0.6, 1],
                          outputRange: [0, spark.y * 1.15, spark.y * 0.8],
                        }),
                      },
                    ],
                  }}
                >
                  {spark.kind ? (
                    <JourneyStar
                      size={spark.kind === 1 ? 26 : 18}
                      earned
                      outline="transparent"
                    />
                  ) : (
                    <View
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: 6,
                        backgroundColor: i % 2 ? "#FF7A5C" : "#25C7B7",
                      }}
                    />
                  )}
                </Animated.View>
              ))}
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: -size * 0.32,
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingLeft: 14,
                paddingRight: 20,
                paddingVertical: 8,
                borderRadius: 40,
                borderWidth: 4,
                borderColor: "#FFFFFF",
                backgroundColor: "#FFD23F",
                boxShadow: "0px 8px 20px rgba(10,4,50,0.45)",
                opacity: prize.interpolate({
                  inputRange: [0, 0.3],
                  outputRange: [0, 1],
                  extrapolate: "clamp",
                }),
                transform: [
                  {
                    translateY: prize.interpolate({
                      inputRange: [0, 1],
                      outputRange: [size * 0.4, 0],
                    }),
                  },
                  {
                    scale: prize.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.4, 1],
                    }),
                  },
                ],
              }}
            >
              <Icon name="zap" size={34} color="#4A2C00" />
              <Txt
                size={38}
                face="display"
                weight="bold"
                color="#4A2C00"
                maxFontSizeMultiplier={1.2}
                style={{ lineHeight: 46 }}
              >
                {`+${count}`}
              </Txt>
            </Animated.View>
          </View>
          {/* Its room is kept from the start, so nothing jumps on opening. */}
          <View
            accessibilityLiveRegion="polite"
            style={{ gap: 14, width: "100%", opacity: open ? 1 : 0 }}
          >
            <Txt
              size={23}
              weight="heavy"
              color="#FFD23F"
              style={{ textAlign: "center" }}
            >
              {t("chest.prize", { count })}
            </Txt>
            <Txt
              size={16}
              weight="semibold"
              color="#EDE7FF"
              style={{ textAlign: "center" }}
            >
              {t("chest.how")}
            </Txt>
            <Button
              title={t("chest.take")}
              variant="mustard"
              disabled={!open}
              onPress={onClose}
            />
          </View>
        </View>
      </LinearGradient>
    </Modal>
  );
}
