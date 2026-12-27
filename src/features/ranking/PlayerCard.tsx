import React from "react";
import { View } from "react-native";
import { useLanguage } from "../../localization/LanguageProvider";
import { PublicAchievements } from "../achievements/PublicAchievements";
import { PlayerBanner, PlayerFacts } from "../online/PlayerBanner";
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
  const { t: tr, locale } = useLanguage();
  const { player } = entry;
  const metal = metals[entry.rank as 1 | 2 | 3] ?? {
    ring: "#FFFFFF",
    tone: "violet",
    color: "#6A45E8",
  };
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
      <PlayerBanner player={player} ring={metal.ring} />
      <PlayerFacts facts={facts} />
      <PublicAchievements player={player} />
    </View>
  );
}
