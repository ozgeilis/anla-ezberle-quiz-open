import { useRoundLanguage } from "../../localization/useRoundLanguage";
import { localizedGameQuestion } from "../../localization/questions/game-presentation";
import { TranslationUnavailable } from "../../localization/questions/catalog";
import { useLanguage } from "../../localization/LanguageProvider";
import { useAds } from "../ads/AdProvider";
import { oncePerRound, finishBeforeResults } from "../ads/roundCompletion";
import { useSound } from "../audio/SoundProvider";
import { useAudioObservation } from "../audio/useAudioObservation";
import { quizAudioCues } from "../audio/events";
import { useFeedbackAdvance } from "./useFeedbackAdvance";
import { Arrive } from "../../components/game/Arrive";
import { AnswerMotion, AnswerSplash, type AnswerTone } from "./AnswerSplash";
import { QuestionCountdown } from "./QuestionCountdown";
import React, {
  ComponentRef,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AccessibilityInfo,
  AppState,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useRouter, Stack, usePreventRemove } from "expo-router";
import {
  Button,
  Chip,
  Dialog,
  Icon,
  IconButton,
  s,
  Tap,
  Txt,
  useReducedMotion,
} from "../../components/ui";
import { gameQuestion } from "../../content/questions/registry";
import {
  questionActivity,
  stageActivity,
} from "../../domain/journey/activities";
import { ActivityPill } from "../journey/ActivityPill";
import { HintCard } from "./HintCard";
import { HINTS_PER_ROUND, removedOptions } from "../../domain/journey/hints";
import { ActivityAnswer } from "../journey/ActivityAnswer";
import { useDuel } from "../../storage/DuelProvider";
import { useGame } from "../../storage/GameProvider";
import {
  premiumPalette,
  colors as c,
  radius,
  shadows,
  space,
  useTheme,
} from "../../theme/tokens";

export function QuizScreen({ demo = false }: { demo?: boolean } = {}) {
  const { language, t } = useLanguage();
  const announcement = useRef(t);
  useEffect(() => {
    announcement.current = t;
  }, [t]);
  const router = useRouter();
  const { play } = useSound();
  const solo = useGame();
  const ads = useAds();
  const finishOnce = useRef(oncePerRound());
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const duel = useDuel();
  const role = duel.match?.activeRole;
  const player = role ? duel.match?.players[role] : undefined;
  // Retain the final answered question while persistence and route replacement
  // finish. Clearing the provider session must not render the empty-game prompt.
  const [finishingSession, setFinishingSession] =
    useState<typeof solo.session>(null);
  const activeSession = demo
    ? duel.match?.state === "in_progress"
      ? (player?.session ?? null)
      : null
    : solo.session;
  const session = activeSession ?? finishingSession;
  const finishing = finishingSession !== null;
  const command = (type: "answer" | "next" | "finish", option?: number) => {
    if (!player) return false;
    return type === "answer"
      ? duel.act({
          type,
          playerId: player.id,
          option: option!,
        })
      : duel.act({ type, playerId: player.id });
  };
  const answer = (option: number) =>
    demo ? command("answer", option) : solo.answer(option);
  const next = () => (demo ? command("next") : solo.next());
  const abandon = () => (demo ? duel.act({ type: "cancel" }) : solo.abandon());
  const theme = useTheme();
  const paint = premiumPalette(theme.dark);
  const reduced = useReducedMotion();
  // A timed question shows all of its answers at once, on short phones too.
  const { height } = useWindowDimensions();
  const compact = height < 760;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [leave, setLeave] = useState(false);
  const [hinted, setHinted] = useState<readonly string[]>([]);
  const disablePrevention = usePreventRemove(!!session, () => setLeave(true));
  // Each mounted demo round retains its language too; unavailable English never falls back to Turkish.
  const demoQuestionLanguage = useRoundLanguage(
    demo ? session?.id : undefined,
    language,
  );
  const questionLanguage = demo ? demoQuestionLanguage : solo.questionLanguage;
  const question = useMemo(() => {
    if (!session) return undefined;
    try {
      return localizedGameQuestion(
        session,
        session.questionIds[session.cursor] ?? "",
        questionLanguage,
      );
    } catch (error) {
      if (!(error instanceof TranslationUnavailable)) throw error;
      return undefined;
    }
  }, [session, questionLanguage]);
  const chosen = session?.answers.find((a) => a.questionId === question?.id);
  const openQuestion = solo.openQuestion;
  useEffect(() => {
    if (
      demo ||
      !session ||
      !question ||
      chosen ||
      session.timingVersion === undefined ||
      session.questionOpenedAt !== undefined
    )
      return;
    const open = () => {
      if (
        AppState.currentState === "active" &&
        (Platform.OS !== "web" || document.visibilityState !== "hidden")
      )
        openQuestion(session.id, session.cursor);
    };
    open();
    const listener = AppState.addEventListener("change", open);
    if (Platform.OS === "web")
      document.addEventListener("visibilitychange", open);
    return () => {
      listener.remove();
      if (Platform.OS === "web")
        document.removeEventListener("visibilitychange", open);
    };
  }, [demo, session, chosen, openQuestion, question]);
  useAudioObservation(
    session && question
      ? {
          id: `${session.id}:${demo ? role : "solo"}`,
          cursor: session.cursor,
          answer: chosen ? chosen.option === question.correct : null,
          timedOut: chosen?.timedOut === true,
          hidden: demo,
        }
      : null,
    quizAudioCues,
  );
  useEffect(() => {
    if (chosen && question)
      AccessibilityInfo.announceForAccessibility(
        demo
          ? announcement.current("quiz.announce.demo")
          : announcement.current("quiz.announce.answer", {
              status: announcement.current(
                chosen.timedOut
                  ? "quiz.announce.timeout"
                  : chosen.option === question.correct
                    ? "quiz.announce.correct"
                    : "quiz.announce.wrong",
              ),
              answer: question.options[question.correct] ?? "",
            }),
      );
  }, [chosen, question, demo]);
  const answered = !!chosen;
  useEffect(() => {
    // On small screens the revealed answer would sit under the reply panel.
    if (answered) scroll.current?.scrollToEnd({ animated: !reduced });
  }, [answered, reduced]);
  const goNext = async () => {
    if (!session || !chosen || finishing) return;
    if (session.cursor === 9) {
      if (!demo && ads.roundEndPlacement) {
        await finishOnce
          .current(session.id, () =>
            finishBeforeResults(
              async () => {
                setFinishingSession(session);
                await solo.finish();
              },
              () => ads.completeRound(session.id),
              () => {
                const latest = solo.getSnapshot();
                if (
                  !alive.current ||
                  latest.session ||
                  latest.result?.id !== session.id
                )
                  return;
                disablePrevention();
                router.replace("/results");
              },
            ),
          )
          .catch(() => {
            /* Existing providers surface persistence errors. */
          });
        return;
      }
      setFinishingSession(session);
      if (demo) {
        if (!command("finish")) {
          setFinishingSession(null);
          return;
        }
        play("completed", `demo:${session.id}:${role}:result`);
      } else await solo.finish();
      disablePrevention();
      router.replace(demo ? "/duel" : "/results");
    } else {
      next();
      scroll.current?.scrollTo({ y: 0, animated: !reduced });
    }
  };
  useFeedbackAdvance(
    session && chosen
      ? `${session.id}:${session.cursor}:${demo ? role : "solo"}`
      : null,
    leave || finishing,
    () => void goNext(),
  );
  const leaveDialog = (
    <Dialog
      visible={leave}
      title={t("quiz.leave.title")}
      onClose={() => setLeave(false)}
    >
      <Txt>{demo ? t("quiz.leave.demo") : t("quiz.leave.solo")}</Txt>
      <Button title={t("quiz.continue")} onPress={() => setLeave(false)} />
      <Button
        title={t("quiz.leave.confirm")}
        variant="outline"
        onPress={() => {
          abandon();
          disablePrevention();
          setLeave(false);
          router.replace(demo ? "/duel" : "/");
        }}
      />
    </Dialog>
  );
  if (!session || !question)
    return (
      <View style={{ padding: 24, flex: 1, justifyContent: "center", gap: 20 }}>
        <Txt size={26} weight="heavy">
          {t(session ? "language.unavailable" : "quiz.empty.title")}
        </Txt>
        <Txt>
          {session
            ? t("quiz.translationPaused")
            : demo
              ? t("quiz.empty.demo")
              : t("quiz.empty.solo")}
        </Txt>
        <Button
          title={
            session
              ? t("quiz.leave.confirm")
              : demo
                ? t("quiz.demo.back")
                : t("quiz.home")
          }
          onPress={() =>
            session ? setLeave(true) : router.replace(demo ? "/duel" : "/")
          }
        />
        {leaveDialog}
      </View>
    );
  const journey = demo ? undefined : session.journey;
  const activity = journey
    ? questionActivity(stageActivity(journey.stage), session.cursor, question)
    : !demo && session.activity
      ? questionActivity(session.activity, session.cursor, question)
      : "quiz";
  const hint = hinted.includes(question.id);
  const removed =
    activity === "quiz" && hint && !chosen ? removedOptions(question) : [];
  const feedback: AnswerTone = demo
    ? "locked"
    : chosen?.timedOut
      ? "timeout"
      : chosen?.option === question.correct
        ? "right"
        : "wrong";
  const score =
    session.answers.filter(
      (a) => gameQuestion(session, a.questionId)?.correct === a.option,
    ).length * 100;
  return (
    <View style={{ flex: 1, backgroundColor: paint.canvas }}>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <View
        style={[
          styles.header,
          compact && styles.compactHeader,
          { backgroundColor: theme.background },
        ]}
      >
        <View style={s.row}>
          <IconButton
            name="chevron-left"
            label={t("quiz.leave.label")}
            onPress={() => setLeave(true)}
          />
          <View style={{ flex: 1, minWidth: 0, paddingHorizontal: 4 }}>
            <ActivityPill
              activity={
                journey
                  ? stageActivity(journey.stage)
                  : (!demo && session.activity) || "quiz"
              }
              label={
                demo
                  ? t("quiz.demo.player", { slot: role === "a" ? "A" : "B" })
                  : journey
                    ? stageActivity(journey.stage) === "quiz"
                      ? t("journey.stage", { stage: journey.stage })
                      : `${t("journey.stage", { stage: journey.stage })} · ${t(`activity.${stageActivity(journey.stage)}`)}`
                    : session.activity
                      ? t(`activity.${session.activity}`)
                      : t("quiz.subtitle")
              }
            />
          </View>
        </View>
      </View>
      <View
        style={[
          styles.progressDeck,
          compact && styles.compactDeck,
          { backgroundColor: theme.background, borderColor: theme.border },
        ]}
      >
        <View
          style={[
            s.row,
            {
              justifyContent: "space-between",
              marginBottom: compact ? 4 : space.sm,
              flexWrap: "wrap",
            },
          ]}
        >
          <View>
            <Txt weight="bold" size={16} color={paint.onStage} tabular>
              {t("quiz.question", { number: session.cursor + 1 })}
            </Txt>
          </View>
          {(demo ? duel.questionClock : solo.questionClock) ? (
            <QuestionCountdown
              key={`${session.id}:${session.cursor}`}
              clock={(demo ? duel.questionClock : solo.questionClock)!}
              stopped={!!chosen}
              compact={compact}
              onExpire={
                demo
                  ? () => {
                      if (player)
                        duel.act({ type: "timeout", playerId: player.id });
                    }
                  : solo.expire
              }
            />
          ) : (
            <Txt size={12} color={paint.stageMuted}>
              {t("quiz.demo")}
            </Txt>
          )}
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={t("quiz.answered")}
          accessibilityValue={{ min: 0, max: 10, now: session.answers.length }}
          style={{ flexDirection: "row", gap: space.xs }}
        >
          {session.questionIds.map((id, i) => {
            const response = session.answers.find((a) => a.questionId === id);
            const fill = response
              ? demo
                ? c.gold
                : response.option === gameQuestion(session, id)?.correct
                  ? theme.success
                  : theme.danger
              : i === session.cursor
                ? c.gold
                : theme.track;
            return (
              <View
                key={id}
                style={{
                  flex: 1,
                  height: 5,
                  borderRadius: radius.pill,
                  backgroundColor: fill,
                }}
              />
            );
          })}
        </View>
      </View>
      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, !!chosen && styles.answered]}
        // On short screens the right option may sit under the reply.
        onContentSizeChange={() => {
          if (chosen) scroll.current?.scrollToEnd({ animated: !reduced });
        }}
      >
        {language !== questionLanguage && (
          <Txt size={12} accessibilityRole="alert">
            {t("quiz.languageBound", {
              language: t(`quiz.language.${questionLanguage}`),
            })}
          </Txt>
        )}
        <Arrive
          key={`question:${question.id}`}
          style={[
            styles.question,
            // Room for the hint below the answers.
            height < 900 && { minHeight: 112, paddingVertical: 16 },
            compact && styles.compactQuestion,
            {
              backgroundColor: theme.violetSurface,
              borderColor: "transparent",
            },
          ]}
        >
          <Txt
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
            size={compact ? 19 : 21}
            weight="bold"
            face="body"
            color={theme.text}
            style={{ lineHeight: compact ? 27 : 31, alignSelf: "stretch" }}
          >
            {question.text}
          </Txt>
        </Arrive>
        {activity !== "quiz" ? (
          <ActivityAnswer
            key={question.id}
            activity={activity}
            question={question}
            language={questionLanguage}
            chosen={chosen?.option}
            disabled={
              session.timingVersion !== undefined &&
              session.questionOpenedAt === undefined
            }
            hinted={hint}
            onAnswer={answer}
          />
        ) : (
          <View style={{ gap: compact ? 6 : space.sm }}>
            {question.options.map((option, i) => {
              const correct = !demo && !!chosen && i === question.correct;
              const wrong =
                !demo && !!chosen && chosen.option === i && !correct;
              const demoSelected = demo && chosen?.option === i;
              const background = correct
                ? theme.successSurface
                : wrong
                  ? theme.dangerSurface
                  : paint.paper;
              const border = correct
                ? theme.success
                : wrong
                  ? theme.danger
                  : demoSelected
                    ? theme.accent
                    : paint.edge;
              const textColor = correct ? theme.success : theme.text;
              const markInk = theme.dark ? c.navy : c.white;
              return (
                <Arrive key={`${question.id}-${i}`} order={i}>
                  <AnswerMotion
                    tone={correct ? "right" : wrong ? "wrong" : null}
                  >
                    <Tap
                      label={`${"ABCD"[i]}. ${option}${chosen && !demo ? (correct ? t("quiz.option.correct") : wrong ? t("quiz.option.wrong") : "") : ""}`}
                      disabled={
                        !!chosen ||
                        removed.includes(i) ||
                        (session.timingVersion !== undefined &&
                          session.questionOpenedAt === undefined)
                      }
                      selected={chosen?.option === i}
                      sound={false}
                      onPress={() => answer(i)}
                      style={{
                        opacity: removed.includes(i)
                          ? 0.18
                          : !demo && chosen && !correct && !wrong
                            ? 0.5
                            : 1,
                        borderRadius: 18,
                      }}
                    >
                      <View
                        style={[
                          styles.answer,
                          compact && styles.compactAnswer,
                          {
                            backgroundColor: background,
                            borderColor: border,
                            borderWidth: correct || wrong ? 2 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.letter,
                            {
                              backgroundColor: correct
                                ? theme.success
                                : wrong
                                  ? theme.danger
                                  : theme.panel,
                              borderColor:
                                correct || wrong ? border : theme.panel,
                            },
                          ]}
                        >
                          <Txt
                            size={14}
                            weight="semibold"
                            color={correct || wrong ? markInk : theme.muted}
                          >
                            {"ABCD"[i]}
                          </Txt>
                        </View>
                        <Txt
                          size={16}
                          weight="medium"
                          color={textColor}
                          style={{ flex: 1, minWidth: 0 }}
                        >
                          {option}
                        </Txt>
                        {(correct || wrong) && (
                          <Icon
                            name={correct ? "check-circle" : "x-circle"}
                            color={correct ? textColor : theme.danger}
                            size={22}
                          />
                        )}
                      </View>
                    </Tap>
                  </AnswerMotion>
                </Arrive>
              );
            })}
          </View>
        )}
        {!demo &&
          !chosen &&
          !hint &&
          hinted.filter((id) => session.questionIds.includes(id)).length <
            HINTS_PER_ROUND &&
          (activity === "quiz" ||
            activity === "blank" ||
            activity === "word") && (
            <HintCard
              key={`hint:${question.id}`}
              kind={activity === "word" ? "letters" : "options"}
              clock={solo.questionClock}
              onEarned={() => setHinted((ids) => [...ids, question.id])}
            />
          )}
        {demo && duel.error && (
          <Txt accessibilityRole="alert" color={c.danger}>
            {language === "tr" ? duel.error : t("quiz.error")}
          </Txt>
        )}
      </ScrollView>
      <View
        style={[
          styles.dock,
          { backgroundColor: paint.canvas, borderColor: paint.edge },
        ]}
      >
        <View
          style={[
            s.row,
            {
              justifyContent: "space-between",
              marginBottom: space.xs,
              flexWrap: "wrap",
            },
          ]}
        >
          <Chip icon="star">
            {demo
              ? t("quiz.demo.answers", { count: session.answers.length })
              : t("quiz.score", { score })}
          </Chip>
          <Txt
            size={13}
            color={theme.muted}
            accessibilityLiveRegion="polite"
            style={{ flexShrink: 1 }}
          >
            {finishing
              ? t("quiz.saving")
              : chosen
                ? t("quiz.next")
                : t("quiz.choose")}
          </Txt>
        </View>
      </View>
      {chosen && (
        <AnswerSplash
          key={`${session.id}:${session.cursor}`}
          tone={feedback}
          title={t(`quiz.feedback.${feedbackText[feedback]}`)}
          points={
            feedback === "right"
              ? t("quiz.feedback.points", { points: 100 })
              : undefined
          }
          reduced={reduced}
        />
      )}
      {leaveDialog}
    </View>
  );
}
const feedbackText = {
  right: "correct",
  wrong: "wrong",
  timeout: "timeout",
  locked: "demo",
} as const;
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: 12,
  },
  compactHeader: { paddingTop: 6, paddingBottom: 6 },
  progressDeck: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.lg,
    marginTop: 0,
    overflow: "hidden",
    borderRadius: 22,
    borderWidth: 1.5,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  compactDeck: { paddingTop: 6, paddingBottom: 10, marginBottom: 8 },
  timer: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    backgroundColor: c.paleGold,
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  content: {
    paddingHorizontal: 16,
    // The part of the reply panel that rises above the bottom bar.
    paddingBottom: 56,
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
  },
  answered: { paddingBottom: 84 },
  question: {
    minHeight: 160,
    borderRadius: 24,
    borderWidth: 0,
    paddingHorizontal: 20,
    paddingVertical: 22,
    boxShadow: "none",
    justifyContent: "center",
    marginBottom: space.lg,
  },
  compactQuestion: {
    minHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 8,
  },
  category: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: space.md,
    gap: space.sm,
  },
  answer: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 18,
  },
  compactAnswer: { minHeight: 54, paddingVertical: 6 },
  letter: {
    width: 32,
    minHeight: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    flexShrink: 0,
  },
  explanation: {
    marginTop: space.xl,
    backgroundColor: c.paleGold,
    borderColor: c.creamBorder,
    gap: space.md,
    padding: space.lg,
  },
  explanationIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: c.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  source: {
    minHeight: 44,
    justifyContent: "center",
    backgroundColor: c.cream,
    borderRadius: radius.sm,
    padding: space.md,
    borderWidth: 1.5,
    borderColor: c.creamBorder,
  },
  dock: {
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.md,
    borderTopWidth: 1,
    boxShadow: shadows.dock,
  },
});
