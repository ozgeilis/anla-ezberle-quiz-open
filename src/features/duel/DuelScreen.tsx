import { displayExplanation } from "../../localization/questions/explanation";
import { GameIllustration } from "../../components/game/GameIllustration";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useState } from "react";
import { Linking, View } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import {
  Button,
  Card,
  Chip,
  Dialog,
  Icon,
  IconButton,
  IconName,
  Page,
  s,
  Txt,
} from "../../components/ui";
import { localizedGameQuestion } from "../../localization/questions/game-presentation";
import { TranslationUnavailable } from "../../localization/questions/catalog";
import { CONTENT_CHANNEL } from "../../content/questions";
import { demoPlayers, Role, terminal } from "../../domain/duel/machine";
import { stats } from "../../domain/game/engine";
import { useDuel } from "../../storage/DuelProvider";
import { colors as c, radius, useTheme } from "../../theme/tokens";

export function DuelScreen() {
  const { language, t } = useLanguage();
  const router = useRouter();
  const { match, ready, error, create, act, retry } = useDuel();
  const theme = useTheme();
  const [cancel, setCancel] = useState(false);
  const [review, setReview] = useState(false);
  const [sourceError, setSourceError] = useState(false);
  const state = match?.state;
  const title =
    state === "completed"
      ? t("demo.completed")
      : state === "waiting_for_result"
        ? match?.players.b.result
          ? t("demo.scoresReady")
          : t("demo.waiting")
        : state === "created"
          ? t("demo.created")
          : state === "waiting_for_opponent"
            ? t("demo.invited")
            : state === "cancelled"
              ? t("demo.cancelled")
              : state === "expired"
                ? t("demo.expired")
                : t("demo.challenge");
  const start = (role: Role) => {
    if (
      act({
        type: "start",
        playerId: demoPlayers[role].id,
      })
    )
      router.push("/duel/play");
  };
  const demo = CONTENT_CHANNEL === "prototype";
  return (
    <Page
      title={title}
      subtitle={t("demo.subtitle")}
      right={
        <IconButton
          name="home"
          label={t("demo.home")}
          onPress={() => router.replace("/")}
        />
      }
    >
      <View style={{ gap: 18 }}>
        <Card style={{ gap: 10 }}>
          <Txt weight="heavy">{t("demo.remote")}</Txt>
          <Txt size={12}>{t("demo.remoteDetail")}</Txt>
          <Button
            title={t("demo.remoteOpen")}
            variant="blue"
            icon="wifi"
            onPress={() => router.push("/online")}
          />
        </Card>
        <Chip icon="tool">{t("demo.local")}</Chip>
        <View
          style={{
            borderRadius: radius.card,
            padding: 22,
            overflow: "hidden",
            gap: 18,
            backgroundColor: theme.violetSurface,
          }}
        >
          {state === "completed" ? (
            <View style={{ alignItems: "center", gap: 8 }}>
              <GameIllustration name="success" size={148} />
              <Txt
                size={27}
                weight="heavy"
                color={theme.accent}
                style={{ textAlign: "center" }}
              >
                {match?.outcome?.winner === "tie"
                  ? t("demo.tie")
                  : t("demo.won", {
                      player:
                        match?.outcome?.winner === "a"
                          ? t("demo.playerA")
                          : t("demo.playerB"),
                    })}
              </Txt>
              <Txt color={theme.text} style={{ textAlign: "center" }}>
                {t("demo.resultDetail")}
              </Txt>
            </View>
          ) : (
            <>
              <GameIllustration
                name="social"
                size={160}
                style={{ height: 104, alignSelf: "center" }}
              />
              <View style={[s.row, { justifyContent: "space-around" }]}>
                <View style={{ alignItems: "center", gap: 8 }}>
                  <Avatar size={62} variant={1} />
                  <Txt color={theme.text} weight="bold">
                    {t("demo.playerA")}
                  </Txt>
                </View>
                <Txt color={theme.accent} size={27} weight="heavy">
                  VS
                </Txt>
                <View style={{ alignItems: "center", gap: 8 }}>
                  <Avatar size={62} variant={2} />
                  <Txt color={theme.text} weight="bold">
                    {t("demo.playerB")}
                  </Txt>
                </View>
              </View>
              <Txt
                color={theme.text}
                weight="heavy"
                size={23}
                style={{ textAlign: "center" }}
              >
                {t("demo.ten")}
              </Txt>
              <Txt
                color={theme.muted}
                size={13}
                style={{ textAlign: "center" }}
              >
                {t("demo.roles")}
              </Txt>
            </>
          )}
        </View>
        {error && (
          <Card style={{ gap: 12 }}>
            <Txt accessibilityRole="alert" color={c.danger}>
              {language === "tr" ? error : t("quiz.error")}
            </Txt>
            <Button
              title={t("demo.retry")}
              variant="outline"
              onPress={() => void retry()}
            />
          </Card>
        )}
        {!demo ? (
          <Card>
            <Txt>{t("demo.prototypeOnly")}</Txt>
          </Card>
        ) : !ready ? (
          <Txt>{t("demo.loading")}</Txt>
        ) : (
          <>
            {!match && (
              <>
                <Card style={{ gap: 13 }}>
                  <Txt size={20} weight="heavy">
                    {t("demo.how")}
                  </Txt>
                  {[
                    ["book-open", t("demo.sameQuestions")],
                    ["star", t("demo.scoring")],
                    ["users", t("demo.order")],
                    ["flag", t("demo.tieRule")],
                  ].map(([icon, text]) => (
                    <View
                      key={text}
                      style={[s.row, { alignItems: "flex-start" }]}
                    >
                      <Icon name={icon as IconName} color={c.teal} />
                      <Txt style={{ flex: 1 }}>{text}</Txt>
                    </View>
                  ))}
                </Card>
                <Button
                  title={t("demo.create")}
                  icon="zap"
                  variant="orange"
                  onPress={() => {
                    setReview(false);
                    setSourceError(false);
                    create();
                  }}
                />
              </>
            )}
            {match && (
              <>
                {(state === "created" || state === "waiting_for_opponent") && (
                  <Card style={{ gap: 14 }}>
                    <View style={s.row}>
                      <Icon name="mail" color={c.deepBlue} />
                      <Txt size={20} weight="heavy">
                        {t("demo.deviceOnly")}
                      </Txt>
                    </View>
                    <Txt>{t("demo.noXp")}</Txt>
                    {state === "created" ? (
                      <Button
                        title={t("demo.invite")}
                        icon="mail"
                        variant="blue"
                        onPress={() => act({ type: "invite" })}
                      />
                    ) : (
                      <>
                        <View
                          style={{
                            padding: 16,
                            borderRadius: 16,
                            backgroundColor: c.paleGold,
                            gap: 6,
                          }}
                        >
                          <Txt color={c.darkGold} weight="bold">
                            {t("demo.code")}
                          </Txt>
                          <Txt
                            color={c.navy}
                            weight="heavy"
                            size={23}
                            selectable
                          >{`DEMO-${match.id.slice(-8).toUpperCase()}`}</Txt>
                        </View>
                        <Txt color={theme.muted}>{t("demo.codeDetail")}</Txt>
                        <Button
                          title={t("demo.startA")}
                          icon="play"
                          variant="orange"
                          onPress={() => start("a")}
                        />
                      </>
                    )}
                  </Card>
                )}
                {state === "in_progress" && (
                  <Card style={{ gap: 14 }}>
                    <Txt size={21} weight="heavy">
                      {t("demo.resumePlayer", {
                        player:
                          match.activeRole === "a"
                            ? t("demo.playerA")
                            : t("demo.playerB"),
                      })}
                    </Txt>
                    <Txt>
                      {t("demo.answered", {
                        count:
                          match.players[match.activeRole!].session?.answers
                            .length ?? 0,
                      })}
                    </Txt>
                    <Button
                      title={t("demo.resume")}
                      icon="play"
                      onPress={() => router.push("/duel/play")}
                    />
                  </Card>
                )}
                {(state === "waiting_for_result" || state === "completed") && (
                  <>
                    <View style={{ gap: 12 }}>
                      {(["a", "b"] as Role[]).map((role) => {
                        const p = match.players[role],
                          summary = p.result ? stats(p.result) : undefined;
                        return (
                          <Card
                            key={role}
                            style={{
                              gap: 9,
                              borderColor: role === "a" ? c.teal : c.blue,
                            }}
                          >
                            <View
                              style={[
                                s.row,
                                { justifyContent: "space-between" },
                              ]}
                            >
                              <View style={[s.row, { flexShrink: 1 }]}>
                                <Avatar
                                  variant={role === "a" ? 1 : 2}
                                  size={40}
                                />
                                <Txt
                                  weight="heavy"
                                  size={18}
                                  style={{ flexShrink: 1 }}
                                >
                                  {language === "tr"
                                    ? p.name
                                    : t("demo.demoPlayer", {
                                        slot: role === "a" ? "A" : "B",
                                      })}
                                </Txt>
                              </View>
                              <Icon
                                name={summary ? "check-circle" : "clock"}
                                color={summary ? c.emerald : c.deepBlue}
                              />
                            </View>
                            <Txt
                              size={32}
                              weight="heavy"
                              color={theme.dark ? c.gold : c.teal}
                            >
                              {summary
                                ? t("demo.points", { score: summary.score })
                                : t("demo.roundPending")}
                            </Txt>
                            <Txt color={theme.muted}>
                              {summary
                                ? t("demo.answers", {
                                    correct: summary.correct,
                                    wrong: summary.wrong,
                                  })
                                : t("demo.bPending")}
                            </Txt>
                          </Card>
                        );
                      })}
                    </View>
                    {state === "waiting_for_result" &&
                      (match.players.b.result ? (
                        <Button
                          title={t("demo.resolve")}
                          icon="award"
                          onPress={() => act({ type: "resolve" })}
                        />
                      ) : (
                        <>
                          <Card style={{ gap: 9, backgroundColor: c.paleGold }}>
                            <Txt color={c.darkGold} weight="heavy">
                              {t("demo.aFinished")}
                            </Txt>
                            <Txt color={c.ink}>{t("demo.bNext")}</Txt>
                          </Card>
                          <Button
                            title={t("demo.switchB")}
                            icon="users"
                            variant="blue"
                            onPress={() => start("b")}
                          />
                        </>
                      ))}
                  </>
                )}
                {(state === "expired" || state === "cancelled") && (
                  <Card>
                    <Txt>
                      {state === "expired"
                        ? t("demo.expiredDetail")
                        : t("demo.cancelledDetail")}{" "}
                      {t("demo.soloSafe")}
                    </Txt>
                  </Card>
                )}
                {state === "completed" && (
                  <>
                    <Button
                      title={review ? t("demo.hide") : t("demo.review")}
                      icon="book-open"
                      variant="outline"
                      onPress={() => setReview(!review)}
                    />
                    {sourceError && (
                      <Txt accessibilityRole="alert" color={c.danger}>
                        {t("demo.sourceError")}
                      </Txt>
                    )}
                    {review &&
                      match.manifest.questionIds.map((id, i) => {
                        let q;
                        try {
                          q = localizedGameQuestion(
                            match.players.a.result!,
                            id,
                            language,
                          );
                        } catch (error) {
                          if (!(error instanceof TranslationUnavailable))
                            throw error;
                        }
                        if (!q)
                          return (
                            <Card key={id}>
                              <Txt>{t("language.unavailable")}</Txt>
                            </Card>
                          );
                        return (
                          <Card key={id} style={{ gap: 10 }}>
                            <Txt weight="heavy" size={18}>
                              {i + 1}. {q.text}
                            </Txt>
                            <Txt>
                              {t("demo.answerA")}{" "}
                              {
                                q.options[
                                  match.players.a.result!.answers[i]!.option
                                ]
                              }
                            </Txt>
                            <Txt>
                              {t("demo.answerB")}{" "}
                              {
                                q.options[
                                  match.players.b.result!.answers[i]!.option
                                ]
                              }
                            </Txt>
                            <Txt
                              weight="bold"
                              color={theme.dark ? c.tealLight : c.successInk}
                            >
                              {t("demo.correct")}
                              {q.options[q.correct]}
                            </Txt>
                            <Txt>{displayExplanation(q.explanation)}</Txt>
                            <Button
                              title={q.source.title}
                              icon="external-link"
                              variant="outline"
                              onPress={() =>
                                void Linking.openURL(q.source.url).catch(() =>
                                  setSourceError(true),
                                )
                              }
                            />
                          </Card>
                        );
                      })}
                  </>
                )}
                {terminal(match.state) && (
                  <Button
                    title={
                      state === "completed" ? t("demo.again") : t("demo.new")
                    }
                    icon="rotate-cw"
                    variant="orange"
                    onPress={() => {
                      setReview(false);
                      create();
                    }}
                  />
                )}
                {!terminal(match.state) && (
                  <Button
                    title={t("demo.cancel")}
                    icon="x"
                    variant="outline"
                    onPress={() => setCancel(true)}
                  />
                )}
              </>
            )}
          </>
        )}
        <Txt color={theme.muted} size={12}>
          {t("demo.storage")}
        </Txt>
      </View>
      <Dialog
        visible={cancel}
        title={t("demo.cancelQuestion")}
        onClose={() => setCancel(false)}
      >
        <Txt>{t("demo.cancelDetail")}</Txt>
        <Button title={t("demo.keep")} onPress={() => setCancel(false)} />
        <Button
          title={t("demo.cancelConfirm")}
          variant="outline"
          onPress={() => {
            act({ type: "cancel" });
            setCancel(false);
          }}
        />
      </Dialog>
    </Page>
  );
}
