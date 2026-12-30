import { displayExplanation } from "../../localization/questions/explanation";
import { useLanguage } from "../../localization/LanguageProvider";
import { localizedGameQuestion } from "../../localization/questions/game-presentation";
import { TranslationUnavailable } from "../../localization/questions/catalog";
import React, { useState } from "react";
import { Linking, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Card, Chip, Page, Tap, Txt } from "../../components/ui";
import { gameQuestion } from "../../content/questions/registry";
import type { GameRecord } from "../../domain/game/engine";
import {
  questionActivity,
  stageActivity,
  type ActivityQuestion,
} from "../../domain/journey/activities";
import { useGame } from "../../storage/GameProvider";
import { colors as c, useTheme } from "../../theme/tokens";
function trueFalse(game: GameRecord, id: string, question: ActivityQuestion) {
  return (
    (!!game.journey || !!game.activity) &&
    questionActivity(
      game.journey ? stageActivity(game.journey.stage) : game.activity!,
      game.questionIds.indexOf(id),
      question,
    ) === "truefalse"
  );
}
export default function Review() {
  const { language, t } = useLanguage();
  const router = useRouter();
  const { result } = useGame();
  const theme = useTheme();
  const [all, setAll] = useState(false);
  const wrong =
    result?.answers.filter(
      (a) => gameQuestion(result, a.questionId)?.correct !== a.option,
    ) ?? [];
  return (
    <Page
      title={t("result.review.title")}
      subtitle={
        result
          ? t("result.review.subtitle", { count: wrong.length })
          : t("result.review.empty")
      }
    >
      <Chip icon="edit-3">{t("result.review.sources")}</Chip>
      {result && (
        <Button
          title={all ? t("result.review.wrong") : t("result.review.all")}
          variant="outline"
          onPress={() => setAll(!all)}
        />
      )}
      {result && wrong.length === 0 && !all && (
        <Card style={{ marginVertical: 16, gap: 10 }}>
          <Txt size={22} weight="heavy">
            {t("result.review.perfect")}
          </Txt>
          <Txt>{t("result.review.perfectDetail")}</Txt>
        </Card>
      )}
      <View style={{ gap: 16, marginVertical: 16 }}>
        {(all ? (result?.answers ?? []) : wrong).map((answer) => {
          let q;
          try {
            q = localizedGameQuestion(result!, answer.questionId, language);
          } catch (error) {
            if (!(error instanceof TranslationUnavailable)) throw error;
          }
          if (!q)
            return (
              <Card key={answer.questionId}>
                <Txt>{t("language.unavailable")}</Txt>
              </Card>
            );
          return (
            <Card key={q.id} style={{ gap: 12 }}>
              <Txt size={18} weight="heavy">
                {q.text}
              </Txt>
              {/* A true/false reply is not one of the four options. */}
              {!trueFalse(result!, answer.questionId, q) && (
                <Txt color={c.danger}>
                  {answer.timedOut
                    ? t("quiz.feedback.timeout")
                    : t("result.review.answer", {
                        answer: q.options[answer.option] ?? "",
                      })}
                </Txt>
              )}
              <Txt
                color={theme.dark ? c.tealLight : c.successInk}
                weight="bold"
              >
                {t("result.review.correct", {
                  answer: q.options[q.correct] ?? "",
                })}
              </Txt>
              <Txt>{displayExplanation(q.explanation)}</Txt>
              <Tap
                label={t("result.review.source", { title: q.source.title })}
                onPress={() => {
                  void Linking.openURL(q.source.url).catch(() => {});
                }}
                style={{ minHeight: 44, justifyContent: "center" }}
              >
                <Txt
                  size={12}
                  weight="bold"
                  color={theme.dark ? c.tealLight : c.teal}
                >
                  {q.source.title} ↗
                </Txt>
              </Tap>
            </Card>
          );
        })}
      </View>
      <Button
        title={result ? t("result.review.back") : t("result.home.empty")}
        variant="outline"
        icon="arrow-left"
        onPress={() => {
          if (result && router.canGoBack()) router.back();
          else router.replace(result ? "/results" : "/");
        }}
      />
    </Page>
  );
}
