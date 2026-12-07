import { useLanguage } from "../../localization/LanguageProvider";
import React, { useMemo } from "react";
import { Image, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Icon, Tap, Txt } from "../../components/ui";
import {
  NotificationsButton,
  SettingsButton,
} from "../../components/ui/SettingsButton";
import { progress } from "../../domain/scoring/progress";
import { useGameLibrary } from "../../storage/GameProvider";
import { brandColors, premiumPalette, useTheme } from "../../theme/tokens";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { visibleDisplayName } from "../profile/identity-display";

/** Compact greeting row plus one quiet level/XP strip. */
export function HomeTopBar() {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const theme = useTheme();
  const paint = premiumPalette(theme.dark);
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > 1.35;
  const { displayName } = usePlayerIdentity();
  const { data } = useGameLibrary();
  const p = useMemo(() => progress(data.games), [data.games]);
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const xpText =
    p.level === 100
      ? t("player.maxLevel")
      : `${n(p.levelXp)} / ${n(p.requiredXp)} XP`;
  return (
    <View style={{ gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingBottom: 8,
          borderBottomWidth: 1,
          borderBottomColor: paint.edge,
        }}
      >
        <Image
          source={require("../../../assets/images/brand-mark.png")}
          accessible={false}
          accessibilityIgnoresInvertColors
          style={{ width: 36, height: 36, borderRadius: 10 }}
        />
        <Txt
          size={24}
          weight="bold"
          accessibilityRole="header"
          style={{ flex: 1, letterSpacing: -0.6 }}
        >
          {t("app.title")}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Tap
          fill
          label={t("player.open")}
          onPress={() => router.push("/profile")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            flex: 1,
            minWidth: 0,
          }}
        >
          <Avatar variant={data.profile.avatar} size={40} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt size={13} color={theme.muted}>
              {t("player.hello")}
            </Txt>
            <Txt size={18} weight="semibold" numberOfLines={2}>
              {visibleDisplayName(displayName, t("social.player"))}
            </Txt>
          </View>
        </Tap>
        <NotificationsButton />
        <SettingsButton />
      </View>
      <Tap
        label={`${t("player.level", { level: p.level })}, ${xpText}`}
        onPress={() => router.push("/profile")}
        style={{
          flexDirection: "row",
          flexWrap: stacked ? "wrap" : "nowrap",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: paint.edge,
          backgroundColor: paint.paper,
        }}
      >
        <Icon name="star" size={15} color={theme.goldInk} />
        <Txt size={13} weight="semibold" tabular>
          {t("player.level", { level: p.level })}
        </Txt>
        <View
          style={{
            flex: stacked ? undefined : 1,
            width: stacked ? "100%" : undefined,
            height: 6,
            borderRadius: 3,
            backgroundColor: theme.track,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${Math.max(0, Math.min(100, p.levelPercent))}%`,
              height: "100%",
              borderRadius: 3,
              backgroundColor: brandColors.gold,
            }}
          />
        </View>
        <Txt size={12} color={theme.muted} tabular>
          {xpText}
        </Txt>
      </Tap>
    </View>
  );
}
