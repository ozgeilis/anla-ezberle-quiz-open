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
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, Stack, usePreventRemove } from "expo-router";
import {
  Book,
  Scene,
  CardCorners,
  Pattern,
} from "../../components/game/Artwork";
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
import { useDuel } from "../../storage/DuelProvider";
import { useGame } from "../../storage/GameProvider";
import {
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
  const reduced = useReducedMotion();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [leave, setLeave] = useState(false);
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
  const score =
    session.answers.filter(
      (a) => gameQuestion(session, a.questionId)?.correct === a.option,
    ).length * 100;
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Scene />
      <Stack.Screen options={{ gestureEnabled: false }} />
      <LinearGradient
        colors={["rgba(0,83,89,.92)", "rgba(0,83,89,.70)"]}
        style={styles.header}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Pattern opacity={0.09} />
        </View>
        <View style={s.row}>
          <IconButton
            name="chevron-left"
            label={t("quiz.leave.label")}
            light
            onPress={() => setLeave(true)}
          />
          <Txt
            size={15}
            weight="heavy"
            color={c.white}
            style={{ flex: 1, textAlign: "center" }}
          >
            {demo
              ? t("quiz.demo.player", { slot: role === "a" ? "A" : "B" })
              : t("quiz.subtitle")}
          </Txt>
          <IconButton
            name="x"
            label={t("quiz.leave.open")}
            light
            onPress={() => setLeave(true)}
          />
        </View>
      </LinearGradient>
      <View
        style={[
          styles.progressDeck,
          { backgroundColor: theme.card, borderColor: theme.goldBorder },
        ]}
      >
        <View
          style={[
            s.row,
            {
              justifyContent: "space-between",
              marginBottom: space.sm,
              flexWrap: "wrap",
            },
          ]}
        >
          <View>
            <Txt weight="heavy" size={14}>
              {t("quiz.question", { number: session.cursor + 1 })}
            </Txt>
          </View>
          {(demo ? duel.questionClock : solo.questionClock) ? (
            <QuestionCountdown
              key={`${session.id}:${session.cursor}`}
              clock={(demo ? duel.questionClock : solo.questionClock)!}
              stopped={!!chosen}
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
            <Txt size={12} color={theme.muted}>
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
                  ? c.emerald
                  : c.coral
              : i === session.cursor
                ? c.gold
                : theme.border;
            return (
              <View
                key={id}
                style={{
                  flex: 1,
                  height: 8,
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
        contentContainerStyle={styles.content}
      >
        {language !== questionLanguage && (
          <Txt size={12} accessibilityRole="alert">
            {t("quiz.languageBound", {
              language: t(`quiz.language.${questionLanguage}`),
            })}
          </Txt>
        )}
        <View style={styles.question}>
          <LinearGradient
            colors={[theme.card, theme.card]}
            style={StyleSheet.absoluteFill}
          />
          <CardCorners />
          <View
            pointerEvents="none"
            accessible={false}
            style={{ marginBottom: 6 }}
          >
            <Book size={32} />
          </View>
          <Txt
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
            size={19}
            weight="heavy"
            color={theme.text}
            style={{ textAlign: "center", lineHeight: 27 }}
          >
            {question.text}
          </Txt>
        </View>
        <View style={{ gap: space.sm }}>
          {question.options.map((option, i) => {
            const correct = !demo && !!chosen && i === question.correct;
            const wrong = !demo && !!chosen && chosen.option === i && !correct;
            const demoSelected = demo && chosen?.option === i;
            const background = correct
              ? c.mint
              : wrong
                ? c.dangerBg
                : theme.dark
                  ? theme.card
                  : c.cream;
            const border = correct
              ? c.emerald
              : wrong
                ? c.danger
                : demoSelected
                  ? c.deepBlue
                  : theme.goldBorder;
            const textColor = correct
              ? c.successInk
              : wrong
                ? c.danger
                : theme.text;
            return (
              <Tap
                key={`${question.id}-${i}`}
                label={`${"ABCD"[i]}. ${option}${chosen && !demo ? (correct ? t("quiz.option.correct") : wrong ? t("quiz.option.wrong") : "") : ""}`}
                disabled={
                  !!chosen ||
                  (session.timingVersion !== undefined &&
                    session.questionOpenedAt === undefined)
                }
                selected={chosen?.option === i}
                sound={false}
                onPress={() => answer(i)}
                style={{ opacity: 1, borderRadius: radius.md }}
              >
                <View
                  style={[
                    styles.answer,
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
                          ? c.emerald
                          : wrong
                            ? c.danger
                            : theme.background,
                        borderColor: correct || wrong ? border : theme.border,
                      },
                    ]}
                  >
                    <Txt
                      size={14}
                      weight="heavy"
                      color={correct || wrong ? c.white : theme.muted}
                    >
                      {"ABCD"[i]}
                    </Txt>
                  </View>
                  <Txt
                    size={15}
                    weight="bold"
                    color={textColor}
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    {option}
                  </Txt>
                  {(correct || wrong) && (
                    <Icon
                      name={correct ? "check-circle" : "x-circle"}
                      color={textColor}
                      size={25}
                    />
                  )}
                </View>
              </Tap>
            );
          })}
        </View>
        {demo && duel.error && (
          <Txt accessibilityRole="alert" color={c.danger}>
            {language === "tr" ? duel.error : t("quiz.error")}
          </Txt>
        )}
        {chosen && (
          <View
            accessibilityLiveRegion="polite"
            testID="answer-feedback"
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 18,
              backgroundColor: theme.card,
              borderWidth: 1,
              borderColor: theme.goldBorder,
              flexDirection: "row",
              gap: 8,
              alignItems: "center",
            }}
          >
            <Icon
              name={
                chosen.timedOut
                  ? "clock"
                  : chosen.option === question.correct && !demo
                    ? "check-circle"
                    : "info"
              }
              color={chosen.timedOut ? theme.goldInk : theme.accent}
              size={20}
            />
            <Txt size={13} weight="bold" style={{ flex: 1 }}>
              {demo
                ? t("quiz.feedback.demo")
                : chosen.timedOut
                  ? t("quiz.feedback.timeout")
                  : chosen.option === question.correct
                    ? t("quiz.feedback.correct")
                    : t("quiz.feedback.wrong")}
            </Txt>
          </View>
        )}
      </ScrollView>
      <View
        style={[
          styles.dock,
          { backgroundColor: theme.background, borderColor: theme.border },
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
            size={11}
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
      {leaveDialog}
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: 12,
  },
  progressDeck: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.lg,
    marginTop: 0,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginHorizontal: 16,
    marginBottom: 10,
  },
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
    paddingBottom: 16,
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
  },
  question: {
    minHeight: 128,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.creamBorder,
    padding: space.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.md,
    overflow: "hidden",
    backgroundColor: c.cream,
    boxShadow: shadows.card,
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
    minHeight: 48,
    padding: 10,
    borderRadius: radius.md,
    boxShadow: shadows.answer,
  },
  letter: {
    width: 30,
    minHeight: 30,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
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
    borderWidth: 1,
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
