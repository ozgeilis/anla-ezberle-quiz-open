import { BrandMotif } from "../../components/ui/BrandMotif";
import { useLanguage } from "../../localization/LanguageProvider";
import { localizedResultPresentation } from "../../localization/result-presentation";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import { Icon, IconButton, Txt, useReducedMotion } from "../../components/ui";
import { BackButton } from "../../components/ui/BackButton";
import { resultArtwork } from "./artwork";
import { useTheme } from "../../theme/tokens";

export function ResultExperience({
  correct,
  total,
  wrong,
  unanswered = 0,
  seconds,
  score,
  xp,
  isRecord,
  onHome,
  children,
}: React.PropsWithChildren<{
  correct: number;
  total: number;
  wrong: number;
  unanswered?: number;
  seconds: string;
  score: number;
  xp: number;
  isRecord: boolean;
  onHome: () => void;
}>) {
  const { language, locale, t } = useLanguage();
  const outcome = localizedResultPresentation(correct, total, language),
    theme = useTheme(),
    reduced = useReducedMotion();
  const { fontScale } = useWindowDimensions();
  const hasPlayed = useRef(false);
  const [entrance] = useState(() => new Animated.Value(0));
  const [fill] = useState(() => new Animated.Value(0));
  const [burst] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduced) {
      entrance.setValue(1);
      fill.setValue(1);
      burst.setValue(1);
      return;
    }
    if (hasPlayed.current) return;
    hasPlayed.current = true;
    entrance.setValue(0);
    fill.setValue(0);
    burst.setValue(0);
    const animation = Animated.parallel([
      Animated.timing(entrance, {
        toValue: 1,
        duration: 560,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(fill, {
        toValue: 1,
        duration: 850,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(burst, {
        toValue: 1,
        duration: 1550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [reduced, entrance, fill, burst]);
  const ink = theme.text,
    muted = theme.muted;
  const panel = theme.card;
  return (
    <LinearGradient
      colors={theme.dark ? ["#042E2D", "#0B403C"] : ["#F4F6F1", "#E5EEE8"]}
      style={{ flex: 1 }}
    >
      <BrandMotif color={theme.dark ? "#F7DF9D" : "#064C43"} />
      <ScrollView
        testID={`result-${outcome.tier}`}
        contentContainerStyle={{
          width: "100%",
          maxWidth: 620,
          alignSelf: "center",
          padding: 16,
          paddingBottom: 28,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            minHeight: 44,
          }}
        >
          <BackButton onPress={onHome} />
          <IconButton
            name="x"
            label={t("result.close")}
            onPress={onHome}
            light
          />
        </View>
        <View
          style={{ alignItems: "center", marginTop: -16, paddingBottom: 12 }}
        >
          <View
            pointerEvents="none"
            accessible={false}
            aria-hidden
            style={{
              position: "absolute",
              top: -24,
              width: 290,
              height: 240,
              borderRadius: 160,
              overflow: "hidden",
            }}
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 290 240"
              accessible={false}
            >
              <Defs>
                <RadialGradient id="result-halo">
                  <Stop
                    offset="0"
                    stopColor={outcome.accent}
                    stopOpacity=".45"
                  />
                  <Stop
                    offset=".42"
                    stopColor={outcome.fill}
                    stopOpacity=".17"
                  />
                  <Stop offset="1" stopColor={outcome.fill} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Ellipse
                cx="145"
                cy="118"
                rx="145"
                ry="118"
                fill="url(#result-halo)"
              />
            </Svg>
          </View>
          {!reduced && outcome.confetti > 0 && (
            <View
              testID="result-confetti"
              pointerEvents="none"
              accessible={false}
              aria-hidden
              style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
            >
              {Array.from({ length: outcome.confetti }, (_, i) => (
                <Animated.View
                  key={i}
                  style={{
                    position: "absolute",
                    left: `${5 + ((i * 19) % 90)}%`,
                    top: 20,
                    width: i % 3 ? 5 : 8,
                    height: 12,
                    borderRadius: 2,
                    backgroundColor: [outcome.accent, outcome.fill, "#FF916A"][
                      i % 3
                    ],
                    opacity: burst.interpolate({
                      inputRange: [0, 0.1, 0.8, 1],
                      outputRange: [0, 1, 1, 0],
                    }),
                    transform: [
                      {
                        translateY: burst.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-25, 220 + (i % 4) * 20],
                        }),
                      },
                      {
                        rotate: burst.interpolate({
                          inputRange: [0, 1],
                          outputRange: [`${i * 23}deg`, `${i * 23 + 160}deg`],
                        }),
                      },
                    ],
                  }}
                />
              ))}
            </View>
          )}
          <Animated.View
            style={{
              opacity: entrance,
              transform: [
                {
                  scale: entrance.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.88, 1],
                  }),
                },
              ],
            }}
          >
            <Image
              testID={`result-art-${outcome.tier}`}
              source={resultArtwork[outcome.tier]}
              accessibilityLabel={outcome.label}
              resizeMode="contain"
              style={{
                width: 144,
                height: 144,
              }}
            />
          </Animated.View>
          <Txt
            accessibilityRole="header"
            size={28}
            weight="semibold"
            color="#FFFFFF"
            style={{ textAlign: "center", marginTop: 5 }}
          >
            {outcome.title}
          </Txt>
          <Txt
            size={15}
            color="#E7D3A6"
            style={{ textAlign: "center", maxWidth: 350, marginTop: 5 }}
          >
            {outcome.message}
          </Txt>
        </View>
        <View style={{ gap: 10 }}>
          <View
            style={[
              styles.panel,
              { backgroundColor: panel, borderColor: theme.border },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: 6,
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  alignItems: "baseline",
                  gap: 6,
                }}
              >
                <Txt size={14} color={muted} weight="medium">
                  {t("result.score")}
                </Txt>
                <Txt
                  testID="result-score-value"
                  style={{ lineHeight: 40 }}
                  size={28}
                  weight="semibold"
                  color={ink}
                  tabular
                >
                  {score.toLocaleString(locale)}
                </Txt>
              </View>
              <Txt size={13} color={theme.goldInk} weight="semibold" tabular>
                {xp} XP
              </Txt>
            </View>
            {isRecord && (
              <Txt
                size={12}
                weight="semibold"
                color={theme.goldInk}
                style={{
                  marginBottom: 10,
                  alignSelf: "flex-start",
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 999,
                  backgroundColor: theme.goldSurface,
                  overflow: "hidden",
                }}
              >
                {t("result.record")}
              </Txt>
            )}
            <View
              style={{
                flexDirection: fontScale > 1.35 ? "column" : "row",
                gap: fontScale > 1.35 ? 10 : 0,
              }}
            >
              {[
                {
                  name: "check" as const,
                  value: String(correct),
                  label: t("result.correct"),
                  tone: theme.success,
                },
                {
                  name: "x" as const,
                  value: String(wrong),
                  label: t("result.wrong"),
                  tone: theme.danger,
                },
                ...(unanswered
                  ? [
                      {
                        name: "minus" as const,
                        value: String(unanswered),
                        label: t("result.unanswered"),
                        tone: theme.goldInk,
                      },
                    ]
                  : []),
                {
                  name: "clock" as const,
                  value: seconds,
                  label: t("result.time"),
                  tone: theme.accent,
                },
              ].map((item, i) => (
                <View
                  key={item.label}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    alignItems: "center",
                    borderLeftWidth: i && fontScale <= 1.35 ? 1 : 0,
                    borderColor: theme.border,
                    gap: 3,
                    flexDirection: fontScale > 1.35 ? "row" : "column",
                    justifyContent:
                      fontScale > 1.35 ? "space-between" : undefined,
                  }}
                >
                  <View
                    style={[styles.statIcon, { backgroundColor: theme.panel }]}
                  >
                    <Icon name={item.name} color={item.tone} size={16} />
                  </View>
                  <Txt size={20} weight="semibold" color={ink} tabular>
                    {item.value}
                  </Txt>
                  <Txt size={12} color={muted}>
                    {item.label}
                  </Txt>
                </View>
              ))}
            </View>
          </View>
          <View
            style={[
              styles.panel,
              { backgroundColor: panel, borderColor: theme.border },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 6,
                marginBottom: 9,
              }}
            >
              <Txt size={14} weight="medium" color={muted}>
                {t("result.accuracy")}
              </Txt>
              <Txt size={20} weight="semibold" color={ink} tabular>
                {new Intl.NumberFormat(locale, {
                  style: "percent",
                  maximumFractionDigits: 1,
                }).format(outcome.percent / 100)}
              </Txt>
            </View>
            <View
              testID="result-success-meter"
              accessibilityRole="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={outcome.percent}
              accessibilityLabel={t("result.accuracy.label")}
              accessibilityValue={{ min: 0, max: 100, now: outcome.percent }}
              style={{
                height: 8,
                borderRadius: 4,
                backgroundColor: theme.track,
                overflow: "hidden",
              }}
            >
              <Animated.View
                style={{
                  width: `${outcome.fraction * 100}%`,
                  height: "100%",
                  transformOrigin: "left center",
                  transform: [{ scaleX: fill }],
                }}
              >
                <View
                  style={{
                    height: "100%",
                    borderRadius: 4,
                    backgroundColor: outcome.fill,
                  }}
                />
              </Animated.View>
            </View>
          </View>
          {children}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  panel: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
});
