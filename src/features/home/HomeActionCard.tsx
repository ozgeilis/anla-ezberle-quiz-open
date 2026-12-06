import { LinearGradient } from "expo-linear-gradient";
import { BrandMotif } from "../../components/ui/BrandMotif";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { Image, View, useWindowDimensions } from "react-native";
import { Icon, Tap, TextAction, Txt } from "../../components/ui";
import type { IconName } from "../../components/ui/primitives";
import { brandColors, gradients, useTheme } from "../../theme/tokens";
import { homeActionTone } from "../../theme/palette";

const brandMark = require("../../../assets/images/brand-mark.png");

/** One card system for every home tile: surface, icon tile, title, value. */
export function HomeActionCard({
  id,
  title,
  label,
  icon,
  value,
  description,
  onPress,
}: {
  id: string;
  title: string;
  label: string;
  icon: IconName;
  value?: string;
  description?: string;
  onPress: () => void;
}) {
  const t = useTheme();
  const tone = homeActionTone(id, t.dark);
  return (
    <Tap fill label={label} onPress={onPress}>
      <View
        testID={`home-card-${id}`}
        style={{
          flex: 1,
          minHeight: 144,
          padding: 16,
          gap: 10,
          borderRadius: 22,
          borderWidth: 1,
          borderColor: t.border,
          borderTopWidth: 3,
          borderTopColor: tone.edge,
          backgroundColor: t.card,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: t.mintSurface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={icon} size={19} color={tone.icon} />
          </View>
          <Icon name="chevron-right" size={18} color={t.muted} />
        </View>
        <View
          style={{
            flexGrow: 1,
            minWidth: 0,
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Txt size={16} weight="semibold">
            {title}
          </Txt>
          {value !== undefined && (
            <Txt size={26} weight="bold" tabular>
              {value}
            </Txt>
          )}
          {description && (
            <Txt size={13} color={t.muted}>
              {description}
            </Txt>
          )}
        </View>
      </View>
    </Tap>
  );
}

/** Brand header with the single primary game action. */
export function HomeBrandCard({
  onPlay,
  onChoose,
}: {
  onPlay: () => void;
  onChoose: () => void;
}) {
  const { t } = useLanguage();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 360 || fontScale > 1.3;
  return (
    <LinearGradient
      colors={gradients.hero}
      testID="home-brand"
      style={{
        borderRadius: 26,
        padding: 22,
        paddingBottom: 10,
        gap: 18,
        overflow: "hidden",
        backgroundColor: brandColors.deepGreen,
      }}
    >
      <BrandMotif />
      <Txt
        size={11}
        weight="bold"
        color={brandColors.softGold}
        style={{ letterSpacing: 1.5 }}
      >
        {t("premium.eyebrow")}
      </Txt>
      <View
        style={{
          flexDirection: stacked ? "column" : "row",
          alignItems: stacked ? "flex-start" : "center",
          gap: 14,
        }}
      >
        <Image
          source={brandMark}
          accessibilityIgnoresInvertColors
          accessible={false}
          style={{ width: 48, height: 48, borderRadius: 12 }}
        />
        <View
          style={{
            flex: stacked ? undefined : 1,
            minWidth: 0,
            alignSelf: "stretch",
            gap: 4,
          }}
        >
          <Txt
            size={28}
            weight="semibold"
            color={brandColors.surface}
            accessibilityRole="header"
          >
            {t("premium.headline")}
          </Txt>
          <Txt size={13} color={brandColors.softGold}>
            {t("premium.detail")}
          </Txt>
        </View>
      </View>
      <HomePlayButton onPress={onPlay} />
      <TextAction
        title={t("home.choose")}
        color={brandColors.softGold}
        onPress={onChoose}
      />
    </LinearGradient>
  );
}

export function HomePlayButton({ onPress }: { onPress: () => void }) {
  const { t } = useLanguage();
  return (
    <Tap
      label={t("home.play.label")}
      onPress={onPress}
      style={{
        minHeight: 56,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
        borderRadius: 18,
        paddingHorizontal: 16,
        backgroundColor: brandColors.gold,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
      }}
    >
      <Icon name="play" size={18} color={brandColors.dark} />
      <Txt size={16} weight="semibold" color={brandColors.dark}>
        {t("home.play")}
      </Txt>
    </Tap>
  );
}
