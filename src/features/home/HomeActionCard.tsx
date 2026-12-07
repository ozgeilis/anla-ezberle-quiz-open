import { LinearGradient } from "expo-linear-gradient";
import { BrandArchitecture } from "../../components/ui/BrandArchitecture";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import type { IconName } from "../../components/ui/primitives";
import {
  brandColors,
  gradients,
  premiumPalette,
  shadows,
  useTheme,
} from "../../theme/tokens";
import { homeActionTone } from "../../theme/palette";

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
  const paint = premiumPalette(t.dark);
  return (
    <Tap fill label={label} onPress={onPress}>
      <View
        testID={`home-card-${id}`}
        style={{
          flex: 1,
          minHeight: 156,
          padding: 16,
          gap: 10,
          borderRadius: 22,
          borderWidth: 1,
          borderColor: paint.edge,
          backgroundColor: paint.paper,
          boxShadow: shadows.card,
          overflow: "hidden",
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
              width: 44,
              height: 44,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: paint.edge,
              backgroundColor: paint.inset,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={icon} size={19} color={tone.icon} />
          </View>
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: paint.edge,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="arrow-up-right" size={13} color={paint.muted} />
          </View>
        </View>
        <View
          style={{
            flexGrow: 1,
            minWidth: 0,
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Txt size={16} weight="bold" color={paint.ink}>
            {title}
          </Txt>
          {value !== undefined && (
            <Txt
              size={28}
              weight="bold"
              color={paint.ink}
              tabular
              style={{ lineHeight: 40 }}
            >
              {value}
            </Txt>
          )}
          {description && (
            <Txt size={13} color={paint.muted}>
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
  const showArchitecture = width >= 360 && fontScale <= 1.3;
  return (
    <LinearGradient
      colors={gradients.hero}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      testID="home-brand"
      style={{
        borderRadius: 28,
        padding: 22,
        paddingBottom: 12,
        gap: 20,
        borderWidth: 1,
        borderColor: "#557B63",
        overflow: "hidden",
        backgroundColor: brandColors.dark,
        boxShadow: "0px 12px 28px rgba(4,46,45,0.18)",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View
          style={{ width: 22, height: 1, backgroundColor: brandColors.gold }}
        />
        <Txt
          size={11}
          weight="bold"
          color={brandColors.softGold}
          style={{ letterSpacing: 1.4, flexShrink: 1 }}
        >
          {t("premium.eyebrow")}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 10 }}>
          <Txt
            size={34}
            weight="bold"
            color="#FFF9E9"
            accessibilityRole="header"
            style={{ lineHeight: 42, letterSpacing: -0.8 }}
          >
            {t("premium.headline")}
          </Txt>
          <Txt size={14} color="#D4E3D5">
            {t("premium.detail")}
          </Txt>
        </View>
        {showArchitecture && <BrandArchitecture size={90} />}
      </View>
      <View style={{ gap: 4 }}>
        <HomePlayButton onPress={onPlay} />
        <Tap
          label={t("home.choose")}
          onPress={onChoose}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingVertical: 10,
          }}
        >
          <Txt size={13} weight="semibold" color={brandColors.softGold}>
            {t("home.choose")}
          </Txt>
          <Icon name="arrow-right" size={15} color={brandColors.softGold} />
        </Tap>
      </View>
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
        width: "100%",
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: shadows.goldButton,
      }}
    >
      <LinearGradient
        colors={gradients.action}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          minHeight: 60,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderWidth: 1,
          borderColor: "#F9E4AB",
          borderRadius: 18,
        }}
      >
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: brandColors.dark,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="play" size={15} color={brandColors.softGold} />
        </View>
        <Txt
          size={18}
          weight="bold"
          color={brandColors.dark}
          style={{ flex: 1, minWidth: 0 }}
        >
          {t("home.play")}
        </Txt>
        <Icon name="arrow-right" size={20} color={brandColors.dark} />
      </LinearGradient>
    </Tap>
  );
}
