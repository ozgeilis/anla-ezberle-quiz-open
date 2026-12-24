import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View } from "react-native";
import { Avatar } from "../../components/game/Artwork";
import { Icon, type IconName, Txt } from "../../components/ui";
import { getLevelFromXp } from "../../domain/scoring/levels";
import { isRightToLeft } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { needsBodyGlyphs } from "../../theme/font-family";
import { homeTile } from "../../theme/palette";
import { nameFont, useTheme } from "../../theme/tokens";
import { PublicAchievements } from "../achievements/PublicAchievements";
import type { LeaderboardEntry, RankingPeriod } from "../online/types";

/** Gold, silver and bronze follow the podium; everyone else keeps violet. */
const metals = {
  1: { ring: "#FFD23F", tone: "gold", color: "#C77700" },
  2: { ring: "#D5DDEA", tone: "blue", color: "#5B6B8C" },
  3: { ring: "#F0A36B", tone: "coral", color: "#B4541C" },
} as const;
/** Another player's public card: who they are, their rank and their awards. */
export function PlayerCard({
  entry,
  period,
}: {
  entry: LeaderboardEntry;
  period: RankingPeriod;
}) {
  const { t: tr, language, locale } = useLanguage();
  const theme = useTheme();
  const { player } = entry;
  const metal = metals[entry.rank as 1 | 2 | 3] ?? {
    ring: "#FFFFFF",
    tone: "violet",
    color: "#6A45E8",
  };
  const longest = Math.max(...player.name.split(/\s+/).map((w) => w.length));
  const nameSize = Math.round(Math.max(22, Math.min(32, 400 / longest)));
  const facts = [
    {
      key: "rank",
      icon: "award",
      tone: metal.tone,
      color: metal.color,
      title: tr("ranking.player.rank"),
      value: `${entry.rank}.`,
    },
    {
      key: "xp",
      icon: "zap",
      tone: "teal",
      color: "#00827D",
      title: period === "week" ? tr("ranking.week.xp") : "XP",
      value: entry.xp.toLocaleString(locale),
    },
    {
      key: "games",
      icon: "flag",
      tone: "coral",
      color: "#E8432E",
      title: tr("ranking.player.games"),
      value: entry.games.toLocaleString(locale),
    },
  ] as const;
  return (
    <View testID="player-card" style={{ gap: 14 }}>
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
              backgroundColor: metal.ring,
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
              {tr("player.level", { level: getLevelFromXp(player.xp) })}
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
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {facts.map((fact) => {
          const tile = homeTile(fact.tone, theme.dark);
          return (
            <View
              key={fact.key}
              accessible
              accessibilityLabel={`${fact.title}: ${fact.value}`}
              style={{
                flex: 1,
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
                <Icon name={fact.icon as IconName} size={17} color="#FFFFFF" />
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
              >
                {fact.title}
              </Txt>
            </View>
          );
        })}
      </View>
      <PublicAchievements player={player} />
    </View>
  );
}
