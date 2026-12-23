import { useLanguage } from "../../localization/LanguageProvider";
import { localizedSubjectTitle } from "../../localization/subject-presentation";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { Txt } from "../../components/ui";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import { profileSummary } from "./summary";
import { StatGlyph, type StatIcon } from "./StatGlyph";

interface Cell {
  key: string;
  title: string;
  value: string;
  icon: StatIcon;
  label: string;
  wide?: boolean;
}

/** Each statistic keeps its own colour. */
const looks: Record<
  string,
  { tone: Parameters<typeof homeTile>[0]; color: string }
> = {
  games: { tone: "blue", color: "#2F62D9" },
  accuracy: { tone: "teal", color: "#00827D" },
  score: { tone: "gold", color: "#C77700" },
  streak: { tone: "coral", color: "#E8432E" },
  favorite: { tone: "violet", color: "#6A45E8" },
};
/** Coloured tiles, two columns, only statistics that actually exist on device. */
export function PlayerStatsGrid({
  summary: s,
}: {
  summary: ReturnType<typeof profileSummary>;
}) {
  const { t: tr, language, locale } = useLanguage();
  const t = useTheme();
  const { fontScale, width } = useWindowDimensions();
  const number = (n: number) =>
    new Intl.NumberFormat(
      locale,
      n >= 100000 ? { notation: "compact", maximumFractionDigits: 1 } : {},
    ).format(n);
  const cells: Cell[] = [
    {
      key: "games",
      title: tr("profile.stats.games"),
      value: number(s.games),
      icon: "gamepad",
      label: tr("profile.stats.gamesDetail", { count: s.games }),
    },
  ];
  if (s.accuracy !== null) {
    const accuracy = new Intl.NumberFormat(locale, {
      style: "percent",
      maximumFractionDigits: 0,
    }).format(s.accuracy / 100);
    cells.push({
      key: "accuracy",
      title: tr("profile.stats.accuracy"),
      value: accuracy,
      icon: "target",
      label: tr("profile.stats.accuracyDetail", { value: accuracy }),
    });
  }
  cells.push(
    {
      key: "score",
      title: tr("profile.stats.totalScore"),
      value: number(s.totalScore),
      icon: "award",
      label: tr("profile.stats.scoreDetail", { score: number(s.totalScore) }),
    },
    {
      key: "streak",
      title: tr("profile.stats.streak"),
      value: tr(s.streak === 1 ? "profile.stats.day" : "profile.stats.days", {
        count: s.streak,
      }),
      icon: "flame",
      label: "",
    },
  );
  if (s.favorite) {
    const favorite = localizedSubjectTitle(language, s.favorite);
    cells.push({
      key: "favorite",
      title: tr("profile.stats.favorite"),
      value: favorite,
      icon: "book-open",
      label: "",
      wide: true,
    });
  }
  // Large text or very narrow screens stack to one column.
  const single = fontScale > 1.35 || width < 300;
  const halves = cells.filter((c) => !c.wide).length;
  return (
    <View style={{ gap: 10 }}>
      <Txt size={21} face="display" weight="bold" accessibilityRole="header">
        {tr("profile.stats")}
      </Txt>
      <View
        testID="profile-stats"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        {cells.map((cell, index) => {
          const half = cellsBefore(cells, index);
          // A lone half-width cell at the end spans the row instead of
          // leaving an empty grid slot.
          const full =
            single || cell.wide || (halves % 2 === 1 && half === halves - 1);
          const look = looks[cell.key]!,
            tile = homeTile(look.tone, t.dark);
          return (
            <View
              key={cell.key}
              accessible
              accessibilityLabel={cell.label || `${cell.title}: ${cell.value}`}
              testID={`profile-stat-${cell.key}`}
              style={{
                flexGrow: 1,
                flexBasis: full ? "100%" : "40%",
                minWidth: 0,
                padding: 14,
                gap: 8,
                borderRadius: 22,
                borderWidth: 2,
                borderColor: tile.edge,
                backgroundColor: tile.fill,
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: look.color,
                  }}
                >
                  <StatGlyph name={cell.icon} color="#FFFFFF" size={21} />
                </View>
                <Txt
                  size={13}
                  weight="bold"
                  color={tile.ink}
                  style={{ flexShrink: 1 }}
                >
                  {cell.title}
                </Txt>
              </View>
              <Txt
                size={cell.wide ? 17 : 32}
                face={cell.wide ? "body" : "display"}
                weight="heavy"
                color={tile.ink}
                style={{ lineHeight: cell.wide ? 24 : 40 }}
                tabular={!cell.wide}
                numberOfLines={cell.wide ? 2 : 1}
                adjustsFontSizeToFit={!cell.wide}
                minimumFontScale={0.7}
              >
                {cell.value}
              </Txt>
            </View>
          );
        })}
      </View>
      {s.games === 0 && (
        <Txt size={13} color={t.muted} testID="profile-stats-empty">
          {tr("profile.stats.empty")}
        </Txt>
      )}
    </View>
  );
}

/** Column position among the half-width cells that precede `index`. */
function cellsBefore(cells: Cell[], index: number) {
  return cells.slice(0, index).filter((c) => !c.wide).length;
}
