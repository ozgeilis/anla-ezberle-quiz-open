import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { Image, View } from "react-native";
import { Icon, Tap, TextAction, Txt } from "../../components/ui";
import type { IconName } from "../../components/ui/primitives";
import { brandColors, useTheme } from "../../theme/tokens";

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
  return (
    <Tap fill label={label} onPress={onPress}>
      <View
        testID={`home-card-${id}`}
        style={{
          flex: 1,
          minHeight: 120,
          padding: 14,
          gap: 10,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: t.border,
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
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: t.mintSurface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={icon} size={19} color={t.accent} />
          </View>
          <Icon name="chevron-right" size={18} color={t.muted} />
        </View>
        <View style={{ flexGrow: 1, justifyContent: "flex-end", gap: 2 }}>
          <Txt size={15} weight="semibold">
            {title}
          </Txt>
          {value !== undefined && (
            <Txt size={24} weight="semibold" tabular numberOfLines={1}>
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
  return (
    <View
      testID="home-brand"
      style={{
        borderRadius: 20,
        padding: 16,
        paddingBottom: 4,
        gap: 14,
        backgroundColor: brandColors.deepGreen,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Image
          source={brandMark}
          accessibilityIgnoresInvertColors
          accessible={false}
          style={{ width: 48, height: 48, borderRadius: 12 }}
        />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt
            size={20}
            weight="semibold"
            color={brandColors.surface}
            accessibilityRole="header"
          >
            {t("app.title")}
          </Txt>
          <Txt size={13} color={brandColors.softGold}>
            {t("app.slogan")}
          </Txt>
        </View>
      </View>
      <HomePlayButton onPress={onPlay} />
      <TextAction
        title={t("home.choose")}
        color={brandColors.softGold}
        onPress={onChoose}
      />
    </View>
  );
}

export function HomePlayButton({ onPress }: { onPress: () => void }) {
  const { t } = useLanguage();
  return (
    <Tap
      label={t("home.play.label")}
      onPress={onPress}
      style={{
        minHeight: 52,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
        borderRadius: 14,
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
