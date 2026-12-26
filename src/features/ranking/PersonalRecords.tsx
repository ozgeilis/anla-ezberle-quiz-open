import React from "react";
import { View } from "react-native";
import { useLanguage } from "../../localization/LanguageProvider";
import { localizedSubjectTitle } from "../../localization/subject-presentation";
import { Icon, Txt } from "../../components/ui";
import { GameIllustration } from "../../components/game/GameIllustration";
import { categoryName } from "../../content/questions";
import { formatTime, stats } from "../../domain/game/engine";
import { learningTopicName } from "../../domain/game/learning";
import { profileSummary } from "../profile/summary";
import { progress } from "../../domain/scoring/progress";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";

/** Existing records and reward calculations, presented as a calm score sheet. */
export function PersonalRecords() {
  const { t: tr, language, locale } = useLanguage();
  const { data } = useGame();
  const t = useTheme();
  const p = progress(data.games);
  const summary = profileSummary(data.games);
  const metrics = [
    ["best", p.best.toLocaleString(locale), "award"],
    ["completed", data.games.length.toLocaleString(locale), "flag"],
    ["xp", p.xp.toLocaleString(locale), "star"],
    [
      "accuracy",
      summary.accuracy === null
        ? tr("ranking.records.none")
        : new Intl.NumberFormat(locale, {
            style: "percent",
            maximumFractionDigits: 1,
          }).format(summary.accuracy / 100),
      "target",
    ],
  ] as const;
  const records = data.games.slice(-30).reverse();
  return (
    <View style={{ gap: 24, marginTop: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {metrics.map(([key, value, icon]) => (
          <View
            key={key}
            style={{
              width: "50%",
              minWidth: 0,
              paddingVertical: 16,
              paddingHorizontal: 4,
              gap: 8,
              borderBottomWidth: 1,
              borderColor: t.border,
            }}
          >
            <View
              style={{ flexDirection: "row", gap: 6, alignItems: "center" }}
            >
              <Icon name={icon} size={15} color={t.accent} />
              <Txt size={12} color={t.muted} style={{ flex: 1 }}>
                {tr(`ranking.records.${key}`)}
              </Txt>
            </View>
            <Txt
              size={28}
              face="display"
              weight="semibold"
              tabular
              style={{ lineHeight: 40 }}
            >
              {value}
            </Txt>
          </View>
        ))}
      </View>
      <Txt
        accessibilityRole="header"
        size={21}
        face="display"
        weight="semibold"
      >
        {tr("ranking.records.title")}
      </Txt>
      {!records.length ? (
        <View style={{ gap: 10, alignItems: "center", paddingVertical: 20 }}>
          <GameIllustration name="encourage" size={100} />
          <Txt weight="semibold" size={18}>
            {tr("ranking.records.empty")}
          </Txt>
          <Txt color={t.muted} style={{ textAlign: "center" }}>
            {tr("ranking.records.emptyDetail")}
          </Txt>
        </View>
      ) : (
        <View
          style={{
            backgroundColor: t.card,
            borderRadius: 22,
            paddingHorizontal: 16,
          }}
        >
          {records.map((game, index) => {
            const result = stats(game);
            return (
              <View
                key={game.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 14,
                  paddingVertical: 18,
                  borderTopWidth: index ? 1 : 0,
                  borderColor: t.border,
                }}
              >
                <View style={{ flex: 1, minWidth: 0, gap: 7 }}>
                  <Txt size={15} weight="semibold">
                    {game.learningTopic
                      ? localizedSubjectTitle(
                          language,
                          learningTopicName(game.learningTopic),
                        )
                      : game.mode === "daily"
                        ? tr("home.daily")
                        : game.mode === "focus" && game.focus
                          ? localizedSubjectTitle(
                              language,
                              categoryName(game.focus),
                            )
                          : tr("ranking.records.mixed")}
                  </Txt>
                  {game.stage && (
                    <Txt size={12} color={t.accent}>
                      {tr("result.stage", { title: tr(`stage.${game.stage}`) })}
                    </Txt>
                  )}
                  <Txt size={12} color={t.muted}>
                    {new Date(game.completedAt).toLocaleDateString(locale, {
                      timeZone: "Europe/Istanbul",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </Txt>
                  <Txt size={11} color={t.muted}>
                    {tr("ranking.records.correct", { correct: result.correct })}{" "}
                    · {formatTime(result.seconds)}
                  </Txt>
                </View>
                <View
                  style={{ alignItems: "flex-end", gap: 2, maxWidth: "32%" }}
                >
                  <Txt
                    size={27}
                    face="display"
                    weight="semibold"
                    color={t.accent}
                    tabular
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                  >
                    {result.score.toLocaleString(locale)}
                  </Txt>
                  <Txt size={11} color={t.muted}>
                    {tr("ranking.records.points")}
                  </Txt>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {data.games.length > 30 && (
        <Txt size={12} color={t.muted}>
          {tr("ranking.records.retained", { count: data.games.length })}
        </Txt>
      )}
    </View>
  );
}
