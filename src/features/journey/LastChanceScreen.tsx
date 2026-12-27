import { Arrive } from "../../components/game/Arrive";
import { Redirect, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { Button, Tap, Txt, useReducedMotion } from "../../components/ui";
import { CONTENT_CHANNEL } from "../../content/questions";
import {
  QuestionClock,
  questionLimitMs,
} from "../../domain/game/question-clock";
import { hashText, questionActivity } from "../../domain/journey/activities";
import {
  canRescue,
  rescueActivity,
  rescueQuestion,
} from "../../domain/journey/rescue";
import type { GameRecord } from "../../domain/game/engine";
import { useLanguage } from "../../localization/LanguageProvider";
import { localizeQuestion } from "../../localization/questions/catalog";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { useSound } from "../audio/SoundProvider";
import { AnswerMotion, AnswerSplash } from "../quiz/AnswerSplash";
import { QuestionCountdown } from "../quiz/QuestionCountdown";
import { ActivityAnswer } from "./ActivityAnswer";

export function LastChanceScreen() {
  const { result } = useGame();
  // Keep the attempt while its answer is being saved into the result.
  const [game] = useState(() => (result && canRescue(result) ? result : null));
  if (!game) return <Redirect href="/results" />;
  return <LastQuestion game={game} />;
}
function LastQuestion({ game }: { game: GameRecord }) {
  const { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter(),
    { play } = useSound(),
    reduced = useReducedMotion(),
    { rescueResult, questionLanguage, data } = useGame();
  const [history] = useState(() => data.games);
  const question = useMemo(() => {
    const canonical = rescueQuestion(
      game,
      history,
      CONTENT_CHANNEL,
      questionLanguage,
    )!;
    const local = localizeQuestion(canonical, questionLanguage, 74);
    const shift = hashText(game.id) % 4;
    const options = local.options.map(
      (_, i) => local.options[(i + shift) % 4]!,
    );
    return {
      id: local.id,
      text: local.question,
      options: options.map((o) => o.text),
      optionIds: options.map((o) => o.id),
      correct: options.findIndex((o) => o.id === canonical.correctOptionId),
      explanation: local.explanation,
    };
  }, [game, history, questionLanguage]);
  const [clock] = useState(
    () =>
      new QuestionClock(
        Date.now(),
        undefined,
        0,
        questionLimitMs(2, question.id),
      ),
  );
  const activity = questionActivity(
    rescueActivity(game.journey!.stage),
    0,
    question,
  );
  // -1 is a timeout, exactly as in an ordinary round.
  const [chosen, setChosen] = useState<number>();
  const [saved, setSaved] = useState<boolean | null>(null);
  const save = async (option: number) => {
    setSaved(null);
    setSaved(
      await rescueResult(question.id, question.optionIds[option] ?? null),
    );
  };
  const answer = (option: number) => {
    if (chosen !== undefined) return;
    setChosen(option);
    play(option === question.correct ? "correct" : "wrong");
    void save(option);
  };
  const won = chosen === question.correct;
  return (
    <ScrollView
      testID="last-chance"
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: 20,
        gap: 18,
        width: "100%",
        maxWidth: 620,
        alignSelf: "center",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Txt size={16} weight="bold" color={theme.accent}>
            {t("journey.stage", { stage: game.journey!.stage })}
          </Txt>
          <Txt face="display" size={30} weight="bold">
            {t("rescue.header")}
          </Txt>
        </View>
        <QuestionCountdown
          clock={clock}
          stopped={chosen !== undefined}
          onExpire={() => answer(-1)}
        />
      </View>
      <View
        style={{
          padding: 22,
          borderRadius: 24,
          backgroundColor: theme.violetSurface,
        }}
      >
        <Txt
          size={21}
          weight="bold"
          accessibilityRole="header"
          style={{ lineHeight: 30 }}
        >
          {question.text}
        </Txt>
      </View>
      {activity !== "quiz" ? (
        <ActivityAnswer
          activity={activity}
          question={question}
          language={questionLanguage}
          chosen={chosen}
          disabled={false}
          onAnswer={answer}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {question.options.map((option, i) => {
            const right = chosen !== undefined && i === question.correct,
              wrong = chosen === i && !right;
            return (
              <Arrive key={i} order={i}>
                <AnswerMotion tone={right ? "right" : wrong ? "wrong" : null}>
                  <Tap
                    label={`${"ABCD"[i]}. ${option}`}
                    disabled={chosen !== undefined}
                    sound={false}
                    onPress={() => answer(i)}
                    style={{
                      opacity: 1,
                      minHeight: 58,
                      padding: 16,
                      borderRadius: 18,
                      borderWidth: 2,
                      justifyContent: "center",
                      borderColor: right
                        ? theme.success
                        : wrong
                          ? theme.danger
                          : theme.border,
                      backgroundColor: right
                        ? theme.successSurface
                        : wrong
                          ? theme.dangerSurface
                          : theme.card,
                    }}
                  >
                    <Txt size={17} weight="medium">
                      {option}
                    </Txt>
                  </Tap>
                </AnswerMotion>
              </Arrive>
            );
          })}
        </View>
      )}
      {chosen !== undefined && (
        <View accessibilityLiveRegion="polite" style={{ gap: 14 }}>
          <AnswerSplash
            inline
            reduced={reduced}
            tone={won ? "right" : chosen === -1 ? "timeout" : "wrong"}
            title={t(
              won
                ? "quiz.feedback.correct"
                : chosen === -1
                  ? "quiz.feedback.timeout"
                  : "quiz.feedback.wrong",
            )}
          />
          <Txt size={17} weight="bold" style={{ textAlign: "center" }}>
            {t(
              saved === false
                ? "rescue.error"
                : won
                  ? "rescue.won"
                  : "rescue.lost",
            )}
          </Txt>
          {saved === false ? (
            <Button
              title={t("result.retrySave")}
              onPress={() => save(chosen)}
            />
          ) : (
            <Button
              title={t("rescue.continue")}
              trailing="arrow-right"
              disabled={saved === null}
              onPress={() => router.replace("/results")}
            />
          )}
        </View>
      )}
    </ScrollView>
  );
}
