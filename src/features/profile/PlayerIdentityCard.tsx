import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, View, useWindowDimensions } from "react-native";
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
  const { fontScale, width, height } = useWindowDimensions();
  const stacked = fontScale > 1.35;
  // Short phones: picture beside the name, so the statistics come into view.
  const compact = height < 760 && !stacked;
  const shownName = visibleDisplayName(name, tr("social.player"));
  const handle = visibleHandle(username);
  const secondary = handle ?? (signedIn ? null : tr("profile.guest"));
  const max = p.level === 100;
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const xpText = max
    ? tr("player.maxLevel")
    : `${n(p.levelXp)} / ${n(p.requiredXp)} XP`;
  // The longest word decides the size, so a name never breaks mid-word.
  const longest = Math.max(...shownName.split(/\s+/).map((w) => w.length));
  const nameSize = Math.round(
    compact
      ? Math.max(18, Math.min(30, (width - 200) / (longest * 0.6)))
      : Math.max(
          24,
          Math.min(44, (Math.min(width, 760) - 100) / (longest * 0.6)),
        ),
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
      <View style={{ padding: compact ? 14 : 20, gap: compact ? 12 : 18 }}>
        <View
          style={{
            flexDirection: compact ? "row" : "column",
            alignItems: "center",
            gap: compact ? 14 : 8,
          }}
        >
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
              <Avatar variant={avatar} size={compact ? 64 : 92} />
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: -2,
                  right: -6,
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
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginTop: -24,
                paddingHorizontal: 14,
                paddingVertical: 5,
                borderRadius: 999,
                borderWidth: 3,
                borderColor: theme.dark ? "#4B31B8" : "#6440DE",
                backgroundColor: "#FFD23F",
              }}
            >
              <Icon name="star" size={13} color="#4A2C00" />
              <Txt size={14} weight="heavy" color="#4A2C00">
                {tr("player.level", { level: p.level })}
              </Txt>
            </View>
          </View>
          <View
            style={{
              alignItems: compact ? "flex-start" : "center",
              gap: 8,
              ...(compact
                ? { flex: 1, minWidth: 0 }
                : { alignSelf: "stretch" }),
            }}
          >
            <Txt
              size={nameSize}
              face="display"
              weight="bold"
              color="#FFFFFF"
              accessibilityRole="header"
              testID="profile-name"
              style={{
                ...lettering,
                textAlign: compact ? "auto" : "center",
                lineHeight: Math.ceil(nameSize * 1.3),
                alignSelf: "stretch",
                marginTop: compact ? 0 : 4,
              }}
            >
              {shownName}
            </Txt>
            {secondary && (
              <View
                style={{
                  flexDirection: "row",
                  maxWidth: "100%",
                  paddingHorizontal: compact ? 10 : 16,
                  paddingVertical: compact ? 4 : 6,
                  borderRadius: 999,
                  backgroundColor: "rgba(24,8,96,0.34)",
                }}
              >
                <Txt
                  size={compact ? 14 : 16}
                  weight="semibold"
                  color="#FFFFFF"
                  testID="profile-handle"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  style={{ flexShrink: 1, letterSpacing: 0.2, lineHeight: 22 }}
                >
                  {handle ? (
                    <>
                      <Text style={{ color: "#FFD23F" }}>@</Text>
                      {handle.slice(1)}
                    </>
                  ) : (
                    secondary
                  )}
                </Txt>
              </View>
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
