import { useLanguage } from "../../localization/LanguageProvider";
import { localizedSubjectTitle } from "../../localization/subject-presentation";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { profileSummary } from "./summary";
import { StatCard } from "./StatCard";
export function PlayerStatsGrid({
  summary: s,
}: {
  summary: ReturnType<typeof profileSummary>;
}) {
  const { t: tr, language, locale } = useLanguage();
  const number = (n: number) =>
    new Intl.NumberFormat(
      locale,
      n >= 10000 ? { notation: "compact", maximumFractionDigits: 1 } : {},
    ).format(n);
  const accuracy =
    s.accuracy === null
      ? "—"
      : new Intl.NumberFormat(locale, {
          style: "percent",
          maximumFractionDigits: 0,
        }).format(s.accuracy / 100);
  const t = useTheme(),
    { fontScale, width } = useWindowDimensions();
  return (
    <View style={{ gap: 10 }}>
      <Txt size={18} weight="bold" accessibilityRole="header">
        {tr("profile.stats")}
      </Txt>
      <Txt size={12} color={t.muted}>
        {tr("profile.stats.scope")}
      </Txt>
      <View
        style={{
          flexDirection: fontScale > 1.3 || width < 300 ? "column" : "row",
          gap: 8,
        }}
      >
        <StatCard
          title={tr("profile.stats.games")}
          value={number(s.games)}
          tone="green"
          icon="gamepad"
          description={tr("profile.stats.gamesDetail", { count: s.games })}
        />
        <StatCard
          title={tr("profile.stats.accuracy")}
          value={accuracy}
          tone="blue"
          icon="target"
          description={tr("profile.stats.accuracyDetail", {
            value:
              s.accuracy === null ? tr("profile.stats.noAccuracy") : accuracy,
          })}
        />
        <StatCard
          title={tr("profile.stats.totalScore")}
          value={number(s.totalScore)}
          tone="gold"
          icon="award"
          description={tr("profile.stats.scoreDetail", {
            score: number(s.totalScore),
          })}
        />
      </View>
      <View
        style={{
          flexDirection: fontScale > 1.3 || width < 300 ? "column" : "row",
          gap: 8,
        }}
      >
        <StatCard
          title={tr("profile.stats.favorite")}
          value={
            s.favorite
              ? localizedSubjectTitle(language, s.favorite)
              : tr("profile.stats.noFavorite")
          }
          tone="purple"
          icon="book-open"
        />
        <StatCard
          title={tr("profile.stats.streak")}
          value={tr(
            s.streak === 1 ? "profile.stats.day" : "profile.stats.days",
            { count: s.streak },
          )}
          tone="coral"
          icon="flame"
        />
      </View>
    </View>
  );
}
