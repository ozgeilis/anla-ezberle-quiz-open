import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Icon, Tap, Txt } from "../../components/ui";
import type { progress } from "../../domain/scoring/progress";
import { isRightToLeft } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { needsBodyGlyphs } from "../../theme/font-family";
import { nameFont, useTheme } from "../../theme/tokens";
import { visibleDisplayName, visibleHandle } from "./identity-display";

/** An eight-pointed star, the geometric motif behind the player's name. */
const STAR =
  "M50 0L64.600 14.600H85.400V35.400L100 50L85.400 64.600V85.400H64.600L50 100L35.400 85.400H14.600V64.600L0 50L14.600 35.400V14.600H35.400Z";
const motifs = [
  { size: 190, left: -70, top: -64, opacity: 0.13 },
  { size: 230, right: -88, top: 58, opacity: 0.11 },
  { size: 74, right: 34, top: 22, opacity: 0.16 },
] as const;
/** The player's own banner: avatar, name, handle, level and the XP bar. */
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
  const { t: tr, locale, language } = useLanguage();
  const router = useRouter();
  const theme = useTheme();
  const { fontScale, width } = useWindowDimensions();
  const stacked = fontScale > 1.35;
  const shownName = visibleDisplayName(name, tr("social.player"));
  const secondary =
    visibleHandle(username) ?? (signedIn ? null : tr("profile.guest"));
  const max = p.level === 100;
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const xpText = max
    ? tr("player.maxLevel")
    : `${n(p.levelXp)} / ${n(p.requiredXp)} XP`;
  // The longest word decides the size, so a name never breaks mid-word.
  const longest = Math.max(...shownName.split(/\s+/).map((w) => w.length));
  const nameSize = Math.round(
    Math.max(24, Math.min(42, (Math.min(width, 760) - 100) / (longest * 0.62))),
  );
  const lettering =
    isRightToLeft(language) || needsBodyGlyphs(shownName)
      ? {}
      : { fontFamily: nameFont };
  return (
    <View
      testID="profile-identity"
      style={{
        borderRadius: 30,
        boxShadow: "0px 10px 24px rgba(60,38,150,0.30)",
      }}
    >
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: 30,
          borderWidth: 2.5,
          borderColor: theme.dark ? "#A893FF" : "#4B2FC0",
          overflow: "hidden",
        }}
      >
        <LinearGradient
          colors={theme.dark ? ["#5A3BD6", "#2E1F86"] : ["#7B55F5", "#4A2CC4"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 1 }}
          style={{ flex: 1 }}
        />
        {motifs.map(({ size, opacity, ...place }) => (
          <Svg
            key={size}
            width={size}
            height={size}
            viewBox="0 0 100 100"
            style={{ position: "absolute", opacity, ...place }}
            aria-hidden
          >
            <Path d={STAR} fill="#FFFFFF" />
          </Svg>
        ))}
      </View>
      <View style={{ padding: 20, gap: 18 }}>
        <View style={{ alignItems: "center", gap: 8 }}>
          <Tap
            label={tr("profile.editAvatar")}
            onPress={() => router.push("/settings/profile")}
            style={{
              borderRadius: 60,
              padding: 5,
              backgroundColor: "#FFD23F",
              boxShadow: "0px 6px 16px rgba(20,10,80,0.35)",
            }}
          >
            <Avatar variant={avatar} size={92} />
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                bottom: 0,
                right: -4,
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#FF6B4A",
                borderWidth: 3,
                borderColor: "#FFFFFF",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="edit-2" size={13} color="#FFFFFF" />
            </View>
          </Tap>
          <Txt
            size={nameSize}
            face="display"
            weight="bold"
            color="#FFFFFF"
            accessibilityRole="header"
            testID="profile-name"
            style={{
              ...lettering,
              textAlign: "center",
              lineHeight: Math.ceil(nameSize * 1.24),
              alignSelf: "stretch",
              marginTop: 6,
              textShadowColor: "rgba(28,10,96,0.55)",
              textShadowOffset: { width: 0, height: 3 },
              textShadowRadius: 0,
            }}
          >
            {shownName}
          </Txt>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
              gap: 8,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: "#FFD23F",
              }}
            >
              <Icon name="star" size={14} color="#4A2C00" />
              <Txt size={14} weight="heavy" color="#4A2C00">
                {tr("player.level", { level: p.level })}
              </Txt>
            </View>
            {secondary && (
              <Txt
                size={14}
                weight="semibold"
                color="#EDE7FF"
                testID="profile-handle"
                style={{ flexShrink: 1, textAlign: "center" }}
              >
                {secondary}
              </Txt>
            )}
          </View>
        </View>
        <View style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: stacked ? "column" : "row",
              justifyContent: "space-between",
              gap: 6,
            }}
          >
            <Txt size={13} weight="semibold" color="#EDE7FF">
              {tr("player.levelProgress")}
            </Txt>
            <Txt size={14} weight="heavy" color="#FFFFFF" tabular>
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
              height: 14,
              borderRadius: 7,
              backgroundColor: "rgba(20,8,84,0.45)",
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${Math.max(0, Math.min(100, p.levelPercent))}%`,
                backgroundColor: "#FFD23F",
                borderRadius: 7,
              }}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
