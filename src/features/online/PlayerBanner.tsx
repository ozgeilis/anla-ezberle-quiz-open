import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Avatar } from "../../components/game/Artwork";
import { Icon, type IconName, Txt } from "../../components/ui";
import { getLevelProgress } from "../../domain/scoring/levels";
import { isRightToLeft } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { needsBodyGlyphs } from "../../theme/font-family";
import { homeTile } from "../../theme/palette";
import { nameFont, useTheme } from "../../theme/tokens";
import type { SocialPlayer } from "./types";

/** The eight-pointed star behind the player's own name, seen here too. */
const STAR =
  "M50 0L64.600 14.600H85.400V35.400L100 50L85.400 64.600V85.400H64.600L50 100L35.400 85.400H14.600V64.600L0 50L14.600 35.400V14.600H35.400Z";
const motifs = [
  { size: 180, left: -70, top: -60, opacity: 0.13 },
  { size: 210, right: -84, top: 60, opacity: 0.11 },
] as const;

/** Another player's banner: avatar, level, name, handle and level progress. */
export function PlayerBanner({
  player,
  ring = "#FFD23F",
  withProgress = false,
}: {
  player: SocialPlayer;
  ring?: string;
  withProgress?: boolean;
}) {
  const { t: tr, language, locale } = useLanguage();
  const theme = useTheme();
  const p = getLevelProgress(player.xp);
  const longest = Math.max(...player.name.split(/\s+/).map((w) => w.length));
  const nameSize = Math.round(Math.max(22, Math.min(34, 400 / longest)));
  return (
    <View
      style={{
        borderRadius: 26,
        borderWidth: 2.5,
        borderColor: theme.dark ? "#A893FF" : "#4B2FC0",
        overflow: "hidden",
      }}
    >
      <LinearGradient
        colors={theme.dark ? ["#5A3BD6", "#2E1F86"] : ["#7B55F5", "#4A2CC4"]}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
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
      <View
        style={{
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 20,
        }}
      >
        <View
          style={{
            borderRadius: 60,
            padding: 5,
            backgroundColor: ring,
          }}
        >
          <Avatar variant={player.avatar} size={88} />
        </View>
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
        <Txt
          size={nameSize}
          face="display"
          weight="bold"
          color="#FFFFFF"
          style={{
            ...(isRightToLeft(language) || needsBodyGlyphs(player.name)
              ? {}
              : { fontFamily: nameFont }),
            textAlign: "center",
            alignSelf: "stretch",
            lineHeight: Math.ceil(nameSize * 1.3),
          }}
        >
          {player.name}
        </Txt>
        <View
          style={{
            maxWidth: "100%",
            paddingHorizontal: 14,
            paddingVertical: 5,
            borderRadius: 999,
            backgroundColor: "rgba(24,8,96,0.34)",
          }}
        >
          <Txt size={15} weight="semibold" color="#FFFFFF" numberOfLines={1}>
            @{player.username}
          </Txt>
        </View>
        {withProgress && !p.atMax && (
          <View style={{ alignSelf: "stretch", gap: 6, marginTop: 6 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Txt size={13} weight="semibold" color="#EDE7FF">
                {tr("player.levelProgress")}
              </Txt>
              <Txt size={13} weight="heavy" color="#FFFFFF" tabular>
                {p.levelXp.toLocaleString(locale)} /{" "}
                {p.requiredXp.toLocaleString(locale)} XP
              </Txt>
            </View>
            <View
              style={{
                height: 12,
                borderRadius: 6,
                overflow: "hidden",
                backgroundColor: "rgba(20,8,84,0.45)",
              }}
            >
              <View
                style={{
                  width: `${p.levelPercent}%`,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: "#FFD23F",
                }}
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

export interface PlayerFact {
  key: string;
  icon: IconName;
  tone: Parameters<typeof homeTile>[0];
  color: string;
  title: string;
  value: string;
}
/** Coloured number tiles in one row. */
export function PlayerFacts({ facts }: { facts: readonly PlayerFact[] }) {
  const theme = useTheme();
  const { fontScale, width } = useWindowDimensions();
  // Four tiles need room; small screens and large text get two rows.
  const paired = facts.length === 4 && (width < 380 || fontScale > 1.2);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {facts.map((fact) => {
        const tile = homeTile(fact.tone, theme.dark);
        return (
          <View
            key={fact.key}
            accessible
            accessibilityLabel={`${fact.title}: ${fact.value}`}
            style={{
              flexGrow: 1,
              flexBasis: paired ? "40%" : 0,
              minWidth: 0,
              alignItems: "center",
              gap: 4,
              paddingVertical: 12,
              paddingHorizontal: 4,
              borderRadius: 20,
              borderWidth: 2,
              borderColor: tile.edge,
              backgroundColor: tile.fill,
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: fact.color,
              }}
            >
              <Icon name={fact.icon} size={17} color="#FFFFFF" />
            </View>
            <Txt
              size={20}
              face="display"
              weight="bold"
              color={tile.ink}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              tabular
            >
              {fact.value}
            </Txt>
            <Txt
              size={12}
              weight="bold"
              color={tile.ink}
              maxFontSizeMultiplier={1.2}
              style={{ textAlign: "center" }}
            >
              {fact.title}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}
