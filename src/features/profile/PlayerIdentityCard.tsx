import { LinearGradient } from "expo-linear-gradient";
import { BrandMotif } from "../../components/ui/BrandMotif";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Icon, Tap, Txt } from "../../components/ui";
import type { progress } from "../../domain/scoring/progress";
import { brandColors, premiumPalette, useTheme } from "../../theme/tokens";
import { visibleDisplayName, visibleHandle } from "./identity-display";

/** Compact identity: avatar, name, optional handle, level and a quiet XP bar. */
export function PlayerIdentityCard({
  name,
  username,
  signedIn,
  avatar,
  progress: p,
}: {
  name: string;
  username?: string | null;
  signedIn: boolean;
  avatar: number;
  progress: ReturnType<typeof progress>;
}) {
  const { t: tr, locale } = useLanguage();
  const router = useRouter();
  const theme = useTheme();
  const paint = premiumPalette(theme.dark);
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > 1.35;
  const shownName = visibleDisplayName(name, tr("social.player"));
  const secondary =
    visibleHandle(username) ?? (signedIn ? null : tr("profile.guest"));
  const max = p.level === 100;
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const xpText = max
    ? tr("player.maxLevel")
    : `${n(p.levelXp)} / ${n(p.requiredXp)} XP`;
  return (
    <LinearGradient
      colors={paint.stage}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      testID="profile-identity"
      style={{
        backgroundColor: theme.card,
        overflow: "hidden",
        borderColor: paint.stageEdge,
        borderWidth: 1,
        borderRadius: 24,
        padding: 24,
        gap: 22,
        boxShadow: "0px 10px 26px rgba(4,46,45,0.16)",
      }}
    >
      <BrandMotif />
      <View
        style={{
          flexDirection: stacked ? "column" : "row",
          gap: 14,
          alignItems: stacked ? "flex-start" : "center",
        }}
      >
        <Tap
          label={tr("profile.editAvatar")}
          onPress={() => router.push("/settings/profile")}
          style={{ borderRadius: 42 }}
        >
          <View
            style={{
              borderRadius: 42,
              borderWidth: 2,
              borderColor: brandColors.gold,
              padding: 2,
            }}
          >
            <Avatar variant={avatar} size={68} />
          </View>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: -2,
              right: -2,
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: theme.card,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: theme.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="edit-2" size={11} color={theme.accent} />
          </View>
        </Tap>
        <View
          style={{
            flex: stacked ? undefined : 1,
            minWidth: 0,
            gap: 2,
            alignSelf: "stretch",
          }}
        >
          <Txt
            size={24}
            weight="bold"
            color={paint.onStage}
            numberOfLines={2}
            ellipsizeMode="tail"
            accessibilityRole="header"
            testID="profile-name"
          >
            {shownName}
          </Txt>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 999,
                backgroundColor: "#F7DF9D",
              }}
            >
              <Icon name="star" size={12} color={brandColors.dark} />
              <Txt size={12} weight="semibold" color={brandColors.dark} tabular>
                {tr("player.level", { level: p.level })}
              </Txt>
            </View>
            {secondary && (
              <Txt
                size={13}
                color={paint.stageMuted}
                numberOfLines={1}
                ellipsizeMode="middle"
                testID="profile-handle"
                style={{ flexShrink: 1 }}
              >
                {secondary}
              </Txt>
            )}
          </View>
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={tr("player.levelProgress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={p.levelPercent}
          aria-valuetext={xpText}
          accessibilityValue={{
            min: 0,
            max: 100,
            now: p.levelPercent,
            text: xpText,
          }}
          style={{
            height: 8,
            borderRadius: 3,
            backgroundColor: "#315F52",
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
        <View
          style={{
            flexDirection: stacked ? "column" : "row",
            justifyContent: "space-between",
            gap: stacked ? 2 : 8,
          }}
        >
          <Txt size={12} color={paint.stageMuted} style={{ flexShrink: 1 }}>
            {tr("player.levelProgress")}
          </Txt>
          <Txt size={12} weight="medium" color={paint.stageMuted} tabular>
            {xpText}
          </Txt>
        </View>
      </View>
    </LinearGradient>
  );
}
