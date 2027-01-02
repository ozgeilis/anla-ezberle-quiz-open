import { JourneyArt } from "../journey/JourneyArt";
import { JourneyResult } from "../journey/JourneyResult";
import { RESCUE_CORRECT } from "../../domain/journey/rescue";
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
import { Icon, IconButton, Txt, useReducedMotion } from "../../components/ui";
import { BackButton } from "../../components/ui/BackButton";
import { resultArtwork } from "./artwork";
import { homeTile } from "../../theme/palette";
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
  nextLevel,
  onHome,
  onShare,
  journeyStage,
  journeyStars = 0,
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
  /** What is still missing for the next level; none at the last one. */
  nextLevel?: { level: number; xp: number; percent: number };
  onHome: () => void;
  onShare: () => void;
  journeyStage?: number;
  journeyStars?: number;
}>) {
  const { language, locale, t } = useLanguage();
  const outcome = localizedResultPresentation(correct, total, language),
    theme = useTheme(),
    reduced = useReducedMotion();
  const { fontScale } = useWindowDimensions();
  const confetti = Math.max(outcome.confetti, isRecord ? 24 : 0);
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
    <View style={{ flex: 1, backgroundColor: theme.background }}>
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
            minHeight: 44,
          }}
        >
          <BackButton onPress={onHome} />
          <IconButton
            name="share-2"
            label={t("result.share")}
            onPress={onShare}
          />
        </View>
        <View style={{ alignItems: "center", marginTop: 6, paddingBottom: 12 }}>
          {!reduced && confetti > 0 && (
            <View
              testID="result-confetti"
              pointerEvents="none"
              accessible={false}
              aria-hidden
              style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
            >
              {Array.from({ length: confetti }, (_, i) => (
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
          {!(journeyStage && !journeyStars) && (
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
              {journeyStage ? (
                <JourneyArt style={{ width: 270, height: 180 }} />
              ) : (
                <Image
                  testID={`result-art-${outcome.tier}`}
                  source={resultArtwork[outcome.tier]}
                  accessibilityLabel={outcome.label}
                  resizeMode="contain"
                  style={{
                    width: 176,
                    height: 176,
                  }}
                />
              )}
            </Animated.View>
          )}
          <Txt
            accessibilityRole="header"
            size={30}
            face="display"
            weight="bold"
            color={theme.text}
            style={{ textAlign: "center", marginTop: 5 }}
          >
            {journeyStage
              ? t(journeyStars ? "journey.completeTitle" : "journey.tryTitle", {
                  stage: journeyStage,
                })
              : outcome.title}
          </Txt>
          {!(
            journeyStage &&
            (journeyStars > 0 || correct >= RESCUE_CORRECT)
          ) && (
            <Txt
              size={15}
              color={theme.muted}
              style={{ textAlign: "center", maxWidth: 350, marginTop: 5 }}
            >
              {journeyStage ? t("journey.tryDetail") : outcome.message}
            </Txt>
          )}
        </View>
        {journeyStage && (
          <JourneyResult
            stage={journeyStage}
            correct={correct}
            stars={journeyStars}
          />
        )}
        <View style={{ gap: 10 }}>
          <View
            style={[
              styles.panel,
              { backgroundColor: panel, borderColor: theme.accent },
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
                <Txt size={15} color={ink} weight="bold">
                  {t("result.score")}
                </Txt>
                <Txt
                  testID="result-score-value"
                  style={{ lineHeight: 40 }}
                  size={34}
                  face="display"
                  weight="bold"
                  color={theme.accent}
                  tabular
                >
                  {score.toLocaleString(locale)}
                </Txt>
              </View>
              <Txt
                size={15}
                color="#3A2600"
                weight="bold"
                tabular
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 5,
                  borderRadius: 16,
                  overflow: "hidden",
                  backgroundColor: "#FFC533",
                }}
              >
                +{xp} XP
              </Txt>
            </View>
            {isRecord && (
              <View
                testID="result-record"
                style={{
                  marginBottom: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                  borderRadius: 14,
                  backgroundColor: "#D63D2A",
                }}
              >
                <Icon name="award" size={20} color="#FFD23F" />
                <Txt
                  size={17}
                  weight="bold"
                  color="#FFFFFF"
                  style={{ flexShrink: 1 }}
                >
                  {t("result.record")}
                </Txt>
              </View>
            )}
            <View
              style={{
                flexDirection: fontScale > 1.35 ? "column" : "row",
                gap: 8,
              }}
            >
              {[
                {
                  name: "check" as const,
                  value: String(correct),
                  label: t("result.correct"),
                  tone: homeTile("teal", theme.dark),
                },
                {
                  name: "x" as const,
                  value: String(wrong),
                  label: t("result.wrong"),
                  tone: homeTile("coral", theme.dark),
                },
                ...(unanswered
                  ? [
                      {
                        name: "minus" as const,
                        value: String(unanswered),
                        label: t("result.unanswered"),
                        tone: homeTile("gold", theme.dark),
                      },
                    ]
                  : []),
                {
                  name: "clock" as const,
                  value: seconds,
                  label: t("result.time"),
                  tone: homeTile("blue", theme.dark),
                },
              ].map((item) => (
                <View
                  key={item.label}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    alignItems: "center",
                    paddingVertical: 10,
                    paddingHorizontal: fontScale > 1.35 ? 14 : 4,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderColor: item.tone.edge,
                    backgroundColor: item.tone.fill,
                    gap: 3,
                    flexDirection: fontScale > 1.35 ? "row" : "column",
                    justifyContent:
                      fontScale > 1.35 ? "space-between" : undefined,
                  }}
                >
                  <View
                    style={[
                      styles.statIcon,
                      { backgroundColor: item.tone.ink },
                    ]}
                  >
                    <Icon name={item.name} color={item.tone.fill} size={17} />
                  </View>
                  <Txt
                    size={22}
                    face="display"
                    weight="bold"
                    color={item.tone.ink}
                    tabular
                  >
                    {item.value}
                  </Txt>
                  <Txt size={12} weight="bold" color={item.tone.ink}>
                    {item.label}
                  </Txt>
                </View>
              ))}
            </View>
            {nextLevel && (
              <View
                testID="result-next-level"
                accessible
                accessibilityLabel={t("result.nextLevel", nextLevel)}
                style={{ gap: 7, marginTop: 14 }}
              >
                <Txt size={14} weight="bold" color={ink} tabular>
                  {t("result.nextLevel", nextLevel)}
                </Txt>
                <View
                  style={{
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: theme.track,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${nextLevel.percent}%`,
                      height: "100%",
                      borderRadius: 5,
                      backgroundColor: "#FFC533",
                    }}
                  />
                </View>
              </View>
            )}
          </View>
          {!journeyStage && (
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
          )}
          {children}
        </View>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  panel: {
    borderWidth: 1.5,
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
