import { LinearGradient } from "expo-linear-gradient";
import React, { type ComponentRef, type Ref } from "react";
import { Image, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Icon, Txt, type IconName } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { JourneyArt } from "../journey/JourneyArt";
import { JourneyStar } from "../journey/JourneyIcons";
import { QrCode } from "../meclis/parts";
import { resultArtwork } from "./artwork";
import { resultPresentation } from "./presentation";

const SITE = "https://islami-quiz.vercel.app";
const PATTERN = [
  { left: "-9%", top: "3%", size: 130 },
  { left: "76%", top: "-6%", size: 150 },
  { left: "80%", top: "47%", size: 120 },
  { left: "-12%", top: "58%", size: 140 },
] as const;
const STAR =
  "M50 0L64.6 14.6H85.4V35.4L100 50L85.4 64.6V85.4H64.6L50 100L35.4 85.4H14.6V64.6L0 50L14.6 35.4V14.6H35.4Z";
/**
 * The picture a player sends to friends. It always looks the same: neither the
 * theme nor the text size of the phone changes it, and no name is on it.
 */
export function ShareCard({
  ref,
  width,
  correct,
  total,
  score,
  time,
  stage,
  stars,
  isRecord,
}: {
  ref?: Ref<ComponentRef<typeof View>>;
  width: number;
  correct: number;
  total: number;
  score: string;
  time: string;
  /** A passed journey stage; other rounds show their result alone. */
  stage?: number;
  stars: number;
  isRecord: boolean;
}) {
  const { t } = useLanguage();
  const k = width / 320;
  const { tier } = resultPresentation(correct, total);
  const passed = !!stage && stars > 0;
  const facts: { icon: IconName; text: string }[] = [
    { icon: "target", text: t("result.card.points", { score }) },
    { icon: "clock", text: time },
  ];
  return (
    <View
      ref={ref}
      testID="share-card"
      collapsable={false}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("result.card.label", { correct, total, score })}
      style={{ width, height: width * 1.38, overflow: "hidden" }}
    >
      <LinearGradient
        colors={["#7A4DFF", "#4A25C4", "#24107A"]}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
          padding: 16 * k,
        }}
      >
        {PATTERN.map(({ size, ...place }, i) => (
          <View key={i} style={{ position: "absolute", ...place }}>
            <Svg width={size * k} height={size * k} viewBox="0 0 100 100">
              <Path d={STAR} fill="#FFFFFF" fillOpacity={0.07} />
            </Svg>
          </View>
        ))}
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: 8 * k }}
        >
          <Image
            source={require("../../../assets/images/brand-mark.png")}
            style={{ width: 30 * k, height: 30 * k, borderRadius: 8 * k }}
          />
          <Txt
            size={19 * k}
            face="display"
            weight="bold"
            color="#FFFFFF"
            maxFontSizeMultiplier={1}
          >
            {t("app.title")}
          </Txt>
        </View>
        {stage || tier === "beginning" || tier === "learning" ? (
          <JourneyArt style={{ width: 168 * k, height: 112 * k }} />
        ) : (
          <Image
            source={resultArtwork[tier]}
            resizeMode="contain"
            style={{ width: 118 * k, height: 112 * k }}
          />
        )}
        <View style={{ alignItems: "center", gap: 5 * k }}>
          <Txt
            size={24 * k}
            face="display"
            weight="bold"
            color="#FFFFFF"
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1}
          >
            {isRecord
              ? t("result.record")
              : passed
                ? t("result.card.stage", { stage })
                : t("result.card.title")}
          </Txt>
          {passed && (
            <View style={{ flexDirection: "row", gap: 5 * k }}>
              {[1, 2, 3].map((star) => (
                <JourneyStar
                  key={star}
                  size={(star === 2 ? 38 : 30) * k}
                  earned={star <= stars}
                  empty="#6B4BD0"
                  outline="transparent"
                />
              ))}
            </View>
          )}
        </View>
        <View
          style={{
            alignItems: "center",
            backgroundColor: "#FFD23F",
            borderRadius: 22 * k,
            borderWidth: 3 * k,
            borderColor: "#FFFFFF",
            paddingHorizontal: 22 * k,
            paddingVertical: 5 * k,
          }}
        >
          <Txt
            size={36 * k}
            face="display"
            weight="bold"
            color="#3B2100"
            tabular
            maxFontSizeMultiplier={1}
            style={{ lineHeight: 43 * k }}
          >
            {`${correct} / ${total}`}
          </Txt>
          <Txt
            size={13 * k}
            weight="heavy"
            color="#3B2100"
            maxFontSizeMultiplier={1}
          >
            {t("result.correct")}
          </Txt>
        </View>
        <View style={{ flexDirection: "row", gap: 18 * k }}>
          {facts.map(({ icon, text }) => (
            <View
              key={icon}
              style={{ flexDirection: "row", alignItems: "center", gap: 6 * k }}
            >
              <Icon name={icon} size={17 * k} color="#FFD23F" />
              <Txt
                size={15 * k}
                weight="bold"
                color="#FFFFFF"
                tabular
                maxFontSizeMultiplier={1}
              >
                {text}
              </Txt>
            </View>
          ))}
        </View>
        <View
          style={{
            alignSelf: "stretch",
            flexDirection: "row",
            alignItems: "center",
            gap: 12 * k,
            padding: 8 * k,
            borderRadius: 16 * k,
            backgroundColor: "rgba(14, 6, 60, 0.42)",
          }}
        >
          <QrCode value={SITE} size={56 * k} />
          <View style={{ flex: 1, gap: 2 * k }}>
            <Txt
              size={17 * k}
              weight="heavy"
              color="#FFD23F"
              maxFontSizeMultiplier={1}
            >
              {t("result.card.dare")}
            </Txt>
            <Txt
              size={12 * k}
              weight="semibold"
              color="#EDE7FF"
              maxFontSizeMultiplier={1}
            >
              {SITE.replace("https://", "")}
            </Txt>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
