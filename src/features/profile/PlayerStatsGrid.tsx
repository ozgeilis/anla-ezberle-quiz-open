import { useLanguage } from "../../localization/LanguageProvider";
import { localizedSubjectTitle } from "../../localization/subject-presentation";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { Txt } from "../../components/ui";
import { premiumPalette, useTheme } from "../../theme/tokens";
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

/** One surface, two columns, only statistics that actually exist on device. */
export function PlayerStatsGrid({
  summary: s,
}: {
  summary: ReturnType<typeof profileSummary>;
}) {
  const { t: tr, language, locale } = useLanguage();
  const t = useTheme();
  const paint = premiumPalette(t.dark);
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
      <View style={{ gap: 2 }}>
        <Txt size={18} weight="semibold" accessibilityRole="header">
          {tr("profile.stats")}
        </Txt>
        <Txt size={13} color={t.muted}>
          {tr("profile.stats.scope")}
        </Txt>
      </View>
      <View
        testID="profile-stats"
        style={{
          backgroundColor: paint.paper,
          borderColor: paint.edge,
          borderWidth: 1,
          borderRadius: 22,
          flexDirection: "row",
          flexWrap: "wrap",
          overflow: "hidden",
        }}
      >
        {cells.map((cell, index) => {
          const half = cellsBefore(cells, index);
          // A lone half-width cell at the end spans the row instead of
          // leaving an empty grid slot.
          const full =
            single || cell.wide || (halves % 2 === 1 && half === halves - 1);
          const column = full ? 0 : half % 2;
          return (
            <View
              key={cell.key}
              accessible
              accessibilityLabel={cell.label || `${cell.title}: ${cell.value}`}
              testID={`profile-stat-${cell.key}`}
              style={{
                width: full ? "100%" : "50%",
                padding: 18,
                gap: 6,
                borderTopWidth: (single ? index > 0 : cell.wide || half >= 2)
                  ? 1
                  : 0,
                borderLeftWidth: column === 1 ? 1 : 0,
                borderColor: paint.edge,
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 9,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: paint.inset,
                  }}
                >
                  <StatGlyph
                    name={cell.icon}
                    color={index % 2 === 0 ? t.accent : paint.goldInk}
                    size={15}
                  />
                </View>
                <Txt
                  size={12}
                  weight="medium"
                  color={t.muted}
                  style={{ flexShrink: 1 }}
                >
                  {cell.title}
                </Txt>
              </View>
              <Txt
                size={cell.wide ? 17 : 28}
                weight="bold"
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
