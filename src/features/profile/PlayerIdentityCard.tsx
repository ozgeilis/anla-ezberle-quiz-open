import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Tap, Txt } from "../../components/ui";
import type { progress } from "../../domain/scoring/progress";
import { useTheme } from "../../theme/tokens";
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
    <View testID="profile-identity" style={{ gap: 20, alignItems: "stretch" }}>
      <View style={{ alignItems: "center", gap: 10, paddingVertical: 12 }}>
        <Tap
          label={tr("profile.editAvatar")}
          onPress={() => router.push("/settings/profile")}
          style={{
            borderRadius: 30,
            padding: 4,
            backgroundColor: theme.violetSurface,
          }}
        >
          <Avatar variant={avatar} size={72} />
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: -2,
              right: -5,
              width: 27,
              height: 27,
              borderRadius: 14,
              backgroundColor: theme.primary,
              borderWidth: 3,
              borderColor: theme.background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Txt size={10} weight="bold" color={theme.onPrimary}>
              {p.level}
            </Txt>
          </View>
        </Tap>
        <Txt
          size={28}
          face="display"
          weight="semibold"
          accessibilityRole="header"
          testID="profile-name"
          style={{ textAlign: "center", lineHeight: 38, alignSelf: "stretch" }}
        >
          {shownName}
        </Txt>
        {secondary && (
          <Txt
            size={13}
            color={theme.muted}
            testID="profile-handle"
            style={{ textAlign: "center", alignSelf: "stretch" }}
          >
            {secondary}
          </Txt>
        )}
        <Txt size={12} weight="medium" color={theme.accent}>
          {tr("player.level", { level: p.level })}
        </Txt>
      </View>
      <View style={{ gap: 9 }}>
        <View
          style={{
            flexDirection: stacked ? "column" : "row",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <Txt size={12} color={theme.muted}>
            {tr("player.levelProgress")}
          </Txt>
          <Txt size={12} weight="semibold" color={theme.accent} tabular>
            {xpText}
          </Txt>
        </View>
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
            borderRadius: 4,
            backgroundColor: theme.track,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${Math.max(0, Math.min(100, p.levelPercent))}%`,
              backgroundColor: theme.accent,
              borderRadius: 4,
            }}
          />
        </View>
      </View>
    </View>
  );
}
