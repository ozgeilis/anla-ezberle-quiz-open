import { displayExplanation } from "../../localization/questions/explanation";
import { Arrive } from "../../components/game/Arrive";
import { MeclisCard } from "../meclis/MeclisCard";
import { useRoundLanguage } from "../../localization/useRoundLanguage";
import {
  englishContentReady,
  TranslationUnavailable,
} from "../../localization/questions/catalog";
import {
  localizedLiveQuestion,
  localizedLiveReview,
} from "../../localization/questions/live-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import {
  presentLiveText,
  liveLevelTitle,
  liveTopicTitle,
  liveBadgeTitle,
} from "../../localization/live-presentation";
import { useAudioObservation } from "../audio/useAudioObservation";
import { liveAudioCues } from "../audio/events";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Linking,
  Platform,
  Share,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  Button,
  Card,
  Dialog,
  Icon,
  Page,
  Tap,
  TextAction,
  Txt,
  s,
  useReducedMotion,
} from "../../components/ui";
import { GameIllustration } from "../../components/game/GameIllustration";
import { Avatar, Cup, Medal } from "../../components/game/Artwork";
import { AnswerSplash } from "../quiz/AnswerSplash";
import { RoundResultBadge } from "../results/RoundResultBadge";
import { Celebration } from "../../components/game/Celebration";
import { colors as c, shadows, useTheme } from "../../theme/tokens";
import { learningTopicsV1 } from "../../content/questions/learning-topics-v1";
import { liveClock, liveLevels, liveCounts } from "../../domain/live/rules";
import { useOnlineAuth } from "../online/OnlineProvider";
import { useInbox } from "../online/InboxProvider";
import { useAchievements } from "../achievements/AchievementProvider";
import { useLiveRoom } from "./useLiveRoom";
import { livePodiumGradients } from "../../theme/live";
import type { LivePlayer, LiveReview, LiveSettings } from "./types";

function Jewel({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View
      style={{
        padding: 22,
        borderRadius: 24,
        gap: 12,
        overflow: "hidden",
        backgroundColor: t.violetSurface,
      }}
    >
      {children}
    </View>
  );
}

function Review({ review }: { review: LiveReview }) {
  const { t: tr } = useLanguage();
  return (
    <Card style={{ gap: 10, backgroundColor: c.cream, borderColor: c.gold }}>
      <Txt color={c.teal} size={17} weight="heavy">
        {tr("live.learn")}
      </Txt>
      <Txt color={c.ink} size={16}>
        {displayExplanation(review.explanation)}
      </Txt>
      {review.sources.map((source, i) => (
        <Tap
          key={i}
          label={tr("live.source", { title: source.title })}
          onPress={() => {
            if (source.url.startsWith("https://"))
              void Linking.openURL(source.url);
          }}
        >
          <Txt size={12} color={c.teal}>
            {source.publisher} · {source.title} — {source.locator} ↗
          </Txt>
        </Tap>
      ))}
    </Card>
  );
}
function ReadyStatus({ ready }: { ready: boolean }) {
  const { t: tr } = useLanguage();
  const theme = useTheme();
  return (
    <View style={[s.row, { gap: 6 }]}>
      <Icon
        name={ready ? "check-circle" : "clock"}
        size={18}
        color={ready ? theme.accent : theme.goldInk}
      />
      <Txt size={12} weight="bold" color={ready ? theme.accent : theme.goldInk}>
        {ready ? tr("live.ready") : tr("live.waiting")}
      </Txt>
    </View>
  );
}
function Podium({ players }: { players: LivePlayer[] }) {
  const { t: tr } = useLanguage();
  const sorted = [...players].sort(
    (a, b) =>
      (a.rank ?? 99) - (b.rank ?? 99) ||
      a.username.localeCompare(b.username, "tr"),
  );
  const winners = sorted.filter((p) => (p.rank ?? 99) <= 3);
  const metals = livePodiumGradients;
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 7,
        alignItems: "flex-end",
        justifyContent: "center",
        flexWrap: "wrap",
      }}
    >
      {winners.map((p) => {
        const rank = p.rank ?? 3,
          tone = metals[Math.min(rank, 3) - 1]!;
        return (
          <LinearGradient
            key={p.id}
            colors={tone}
            style={{
              flexBasis: "29%",
              flexGrow: 1,
              minWidth: 78,
              maxWidth: 220,
              minHeight: rank === 1 ? 206 : rank === 2 ? 184 : 168,
              borderRadius: 20,
              padding: 10,
              gap: 6,
              alignItems: "center",
              justifyContent: "flex-end",
              borderWidth: 1,
              borderColor: c.cream,
            }}
          >
            <Icon
              name={rank === 1 ? "award" : "star"}
              color={c.navy}
              size={rank === 1 ? 32 : 24}
            />
            <Avatar variant={p.avatar} size={50} />
            <Txt
              size={13}
              color={c.navy}
              weight="heavy"
              style={{ textAlign: "center" }}
            >
              {p.name}
            </Txt>
            <Txt size={11} color={c.navy}>
              @{p.username}
            </Txt>
            <Txt size={18} weight="heavy" color={c.navy}>
              {p.score}
            </Txt>
            <Txt weight="heavy" color={c.navy}>
              {tr("live.rank", { rank })}
            </Txt>
          </LinearGradient>
        );
      })}
    </View>
  );
}
export function LiveScreen() {
  const params = useLocalSearchParams<{ code?: string; room?: string }>(),
    { session } = useOnlineAuth();
  const code =
      typeof params.code === "string" ? params.code.toUpperCase() : undefined,
    room = typeof params.room === "string" ? params.room : undefined;
  return (
    <LiveController
      key={`${session?.user.id ?? "guest"}:${code ?? ""}:${room ?? ""}`}
      code={code}
      initialRoom={room}
    />
  );
}
function LiveController({
  code,
  initialRoom,
}: {
  code?: string;
  initialRoom?: string;
}) {
  const { language, t: tr } = useLanguage();
  const router = useRouter();
  const { session, ready: authReady } = useOnlineAuth(),
    inbox = useInbox(),
    { refresh: refreshAchievements } = useAchievements(),
    reduced = useReducedMotion(),
    theme = useTheme(),
    { width } = useWindowDimensions();
  const actor = session?.user.id;
  const live = useLiveRoom(
      actor,
      inbox.ready,
      code,
      initialRoom,
      tr("live.announce.locked"),
      tr("live.answer.accepted"),
    ),
    { room } = live;
  const [join, setJoin] = useState(code ?? ""),
    [notice, setNotice] = useState(""),
    [confirm, setConfirm] = useState(false),
    [showReview, setShowReview] = useState(false),
    [showSettings, setShowSettings] = useState(false),
    [goHome, setGoHome] = useState(false);
  const questionLanguage = useRoundLanguage(
    room?.startAt ? room.id : undefined,
    language,
  );
  const englishUnavailable = language === "en" && !englishContentReady;
  const presentation = useMemo(() => {
    if (!room?.question) return null;
    try {
      return {
        question: localizedLiveQuestion(room, room.question, questionLanguage),
        review: room.review
          ? localizedLiveReview(
              room,
              room.question,
              room.review,
              questionLanguage,
            )
          : null,
      };
    } catch (error) {
      if (error instanceof TranslationUnavailable) return null;
      throw error;
    }
  }, [room, questionLanguage]);
  const announcement = useRef({ questionLanguage, presentation, tr });
  useEffect(() => {
    announcement.current = { questionLanguage, presentation, tr };
  }, [questionLanguage, presentation, tr]);
  const completed = room?.state === "completed";
  useAudioObservation(
    room
      ? {
          id: `${actor}:${room.id}`,
          position: room.position,
          phase: room.phase,
          state: room.state,
          reviewed: !!room.review,
          correct:
            room.answer && room.review
              ? room.answer.optionId === room.review.correctOptionId
              : null,
          perfect:
            room.players.find((p) => p.id === actor)?.correct ===
            room.settings.count,
        }
      : null,
    liveAudioCues,
  );
  useEffect(() => {
    if (completed) void refreshAchievements();
  }, [completed, refreshAchievements]);
  useEffect(() => {
    if (room?.question)
      AccessibilityInfo.announceForAccessibility(
        announcement.current.questionLanguage === "tr"
          ? `Soru ${room.position}. ${room.question.prompt}`
          : announcement.current.presentation
            ? `${announcement.current.tr("live.question", { number: room.position, total: room.settings.count })}. ${announcement.current.presentation.question.prompt}`
            : announcement.current.tr("language.unavailable"),
      );
  }, [room?.position, room?.question, room?.settings.count]);
  const localWeb =
    Platform.OS === "web" &&
    /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
  const invite = room
    ? Platform.OS === "web" && !localWeb
      ? `${window.location.origin}/live?code=${room.code}`
      : `anla-ezberle-quiz://live?code=${room.code}`
    : "";
  const inviteText = room
    ? tr("live.invite", {
        title: tr("app.title"),
        code: room.code,
        link: invite,
      })
    : "";
  const share = async () => {
    try {
      await Share.share({ message: inviteText });
    } catch {
      setNotice("Paylaşım açılamadı. Oda kodunu kopyalayabilirsin.");
    }
  };
  const whatsapp = async () => {
    try {
      await Linking.openURL(
        `https://wa.me/?text=${encodeURIComponent(inviteText)}`,
      );
    } catch {
      setNotice("WhatsApp açılamadı. Telefonun paylaşım menüsünü kullan.");
    }
  };
  const copy = async () => {
    if (room)
      try {
        await Clipboard.setStringAsync(room.code);
        setNotice("Oda kodu kopyalandı.");
      } catch {
        setNotice("Kopyalanamadı. Oda kodunu elle paylaşabilirsin.");
      }
  };
  const host = room?.hostId === actor,
    me = room?.players.find((p) => p.id === actor),
    active =
      room && !["completed", "cancelled", "expired"].includes(room.state);
  const remaining = room?.startAt
    ? liveClock(
        Date.parse(room.startAt),
        live.now,
        room.settings.count,
        room.settings.seconds,
      )
    : null;
  const change = (next: LiveSettings) =>
    void live.run("room_settings", {
      roomId: room!.id,
      topic: next.topic,
      level: next.level,
      count: next.count,
    });
  const available = (settings: LiveSettings) =>
    live.combinations.some(
      (c) =>
        c.topic === settings.topic &&
        c.level === settings.level &&
        c.count === settings.count &&
        c.available,
    );
  return (
    <Page
      title={
        room?.state === "playing"
          ? tr("live.title.play")
          : room?.state === "completed"
            ? tr("live.title.result")
            : tr("live.title.social")
      }
      onBack={() => {
        if (active) {
          setGoHome(true);
          setConfirm(true);
          return;
        }
        if (router.canGoBack()) router.back();
        else router.replace("/");
      }}
      subtitle={tr(
        room && room.pacingVersion !== 1
          ? "live.subtitle.synchronized"
          : "live.subtitle",
      )}
      scrollResetKey={`${room?.id ?? "entry"}:${room?.state}:${room?.position}`}
    >
      <View style={{ gap: 18, paddingBottom: 24 }}>
        {!!live.error && (
          <Card
            style={{ backgroundColor: theme.goldSurface, borderColor: c.gold }}
          >
            <Txt accessibilityRole="alert" color={theme.goldInk}>
              {presentLiveText(language, live.error)}
            </Txt>
            {live.needsProfile && (
              <Button
                title={tr("live.profile.complete")}
                icon="user"
                variant="green"
                onPress={() => router.push("/profile")}
              />
            )}
            <Button
              title={tr("live.refresh")}
              compact
              variant="outline"
              onPress={() => void live.refresh()}
            />
          </Card>
        )}
        {actor && englishUnavailable && !room && (
          <Txt>{tr("language.unavailable")}</Txt>
        )}
        {room?.startAt && questionLanguage !== language && (
          <Txt>{tr("language.roundNotice")}</Txt>
        )}
        {!!notice && (
          <Txt accessibilityLiveRegion="polite" color={theme.accent}>
            {presentLiveText(language, notice)}
          </Txt>
        )}
        {!room && <MeclisCard />}
        {!actor ? (
          <Jewel>
            <GameIllustration
              name="social"
              size={160}
              style={{ alignSelf: "center", width: "100%", height: 118 }}
            />
            <View style={s.row}>
              <Cup size={36} />
              <Txt
                size={18}
                weight="heavy"
                color={theme.accent}
                style={{ flex: 1 }}
              >
                {tr("live.hero")}
              </Txt>
            </View>
            <Txt color={theme.text}>{tr("live.guest.detail")}</Txt>
            {code && (
              <Txt color={theme.accent}>{tr("live.code.saved", { code })}</Txt>
            )}
            <Button
              title={authReady ? tr("live.signIn") : tr("live.session.loading")}
              disabled={!authReady}
              icon="log-in"
              variant="mustard"
              onPress={() =>
                router.push({
                  pathname: "/online",
                  params: { returnTo: "live" },
                })
              }
            />
          </Jewel>
        ) : !inbox.ready ? (
          <Card>
            <Txt>{tr("live.profile.wait")}</Txt>
            <Button
              title={tr("live.profile.open")}
              variant="outline"
              onPress={() => router.push("/profile")}
            />
          </Card>
        ) : !room ? (
          <>
            <Jewel>
              <GameIllustration
                name="social"
                size={150}
                style={{ alignSelf: "center", height: 98 }}
              />
              <View style={[s.row, { gap: 12 }]}>
                <Cup size={36} />
                <View style={{ flex: 1 }}>
                  <Txt size={18} color={theme.text} weight="heavy">
                    {tr("live.meeting")}
                  </Txt>
                  <Txt color={theme.accent}>{tr("live.private")}</Txt>
                </View>
              </View>
              <Txt color={theme.text}>{tr("live.setup.detail")}</Txt>
              <Button
                title={tr("live.create")}
                icon="plus-circle"
                variant="mustard"
                disabled={
                  live.busy || englishUnavailable || !live.combinations.length
                }
                onPress={() => void live.create()}
              />
              <Txt color={theme.text} size={12}>
                {tr("live.scoring")}
              </Txt>
            </Jewel>
            <Card style={{ gap: 13, borderColor: theme.accent }}>
              <Txt size={18} weight="heavy">
                {tr("live.join.title")}
              </Txt>
              <Txt color={theme.muted}>{tr("live.join.detail")}</Txt>
              <TextInput
                accessibilityLabel={tr("live.code")}
                placeholder="ABC234"
                placeholderTextColor={theme.muted}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={6}
                value={join}
                onChangeText={(v) =>
                  setJoin(v.toUpperCase().replace(/[^A-Z2-9]/g, ""))
                }
                style={{
                  fontSize: 20,
                  fontWeight: "800",
                  letterSpacing: 4,
                  textAlign: "center",
                  padding: 16,
                  color: theme.goldInk,
                  backgroundColor: theme.goldSurface,
                  borderRadius: 16,
                  borderWidth: 2,
                  borderColor: c.mustard,
                }}
              />
              <Button
                title={tr("live.join")}
                icon="arrow-right"
                variant="green"
                disabled={
                  live.busy || englishUnavailable || !/^[A-Z2-9]{6}$/.test(join)
                }
                onPress={() => void live.run("room_join", { code: join })}
              />
            </Card>
            {!!live.rooms.length && (
              <Card style={{ gap: 10 }}>
                <Txt size={18} weight="heavy">
                  {tr("live.recent")}
                </Txt>
                {live.rooms.slice(0, 6).map((item) => (
                  <Button
                    key={item.id}
                    title={`${item.code} · ${item.state === "completed" ? tr("live.room.result") : item.state === "lobby" ? tr("live.room.lobby") : item.state === "cancelled" ? tr("live.room.closed") : item.state === "expired" ? tr("live.room.expired") : tr("live.room.resume")}`}
                    compact
                    variant="outline"
                    disabled={live.busy}
                    onPress={() =>
                      void live.run("room_get", { roomId: item.id })
                    }
                  />
                ))}
              </Card>
            )}
          </>
        ) : (
          <>
            {room.state === "lobby" ? (
              <>
                <Jewel>
                  <View
                    style={[
                      s.row,
                      {
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 10,
                      },
                    ]}
                  >
                    <Txt color={theme.text} weight="heavy" size={18}>
                      {tr("live.yourRoom")}
                    </Txt>
                    <Txt color={theme.accent} size={12}>
                      {presentLiveText(language, live.connection)}
                    </Txt>
                  </View>
                  <Txt
                    accessibilityLabel={tr("live.code.label", {
                      code: room.code.split("").join(" "),
                    })}
                    size={24}
                    weight="heavy"
                    color={theme.accent}
                    style={{ textAlign: "center", letterSpacing: 3 }}
                  >
                    {room.code}
                  </Txt>
                  <Txt color={theme.text} style={{ textAlign: "center" }}>
                    {tr("live.shareCode")}
                  </Txt>
                  <View
                    style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}
                  >
                    <Button
                      compact
                      fill
                      style={{ flex: 1 }}
                      title={tr("live.copy")}
                      icon="copy"
                      variant="outline"
                      onPress={() => void copy()}
                    />
                    <Button
                      compact
                      fill
                      style={{ flex: 1 }}
                      title={tr("live.share")}
                      icon="share-2"
                      variant="outline"
                      onPress={() => void share()}
                    />
                  </View>
                  <TextAction
                    color="#D9F3E9"
                    title={tr("live.whatsapp")}
                    onPress={() => void whatsapp()}
                  />
                  <Txt color={theme.text} size={11}>
                    {localWeb ? tr("live.localLink") : tr("live.link.detail")}
                  </Txt>
                </Jewel>
                <Card style={{ gap: 12 }}>
                  <Txt size={18} weight="heavy">
                    {tr("live.room.lobby")}
                  </Txt>
                  {room.players.map((p) => (
                    <View
                      key={p.id}
                      style={[
                        s.row,
                        {
                          gap: 12,
                          padding: 12,
                          borderRadius: 18,
                          backgroundColor: p.ready
                            ? theme.mintSurface
                            : theme.goldSurface,
                          borderWidth: 1,
                          borderColor: p.ready ? c.turquoise : c.mustard,
                        },
                      ]}
                    >
                      <Avatar variant={p.avatar} size={36} />
                      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                        <Txt weight="heavy" size={16}>
                          {p.name}
                        </Txt>
                        <Txt size={12} color={theme.muted}>
                          @{p.username}
                        </Txt>
                        {p.id === room.hostId && (
                          <Txt size={11} weight="bold" color={theme.goldInk}>
                            {tr("live.host")}
                          </Txt>
                        )}
                        {width < 360 && <ReadyStatus ready={p.ready} />}
                      </View>
                      {width >= 360 && <ReadyStatus ready={p.ready} />}
                    </View>
                  ))}
                  <Button
                    title={
                      me?.ready ? tr("live.notReady") : tr("live.iAmReady")
                    }
                    icon="check-circle"
                    variant={me?.ready ? "outline" : "green"}
                    disabled={live.busy}
                    onPress={() =>
                      void live.run("room_ready", {
                        roomId: room.id,
                        ready: !me?.ready,
                      })
                    }
                  />
                  {host && (
                    <Button
                      title={tr("live.start")}
                      icon="play"
                      variant="green"
                      disabled={
                        live.busy ||
                        englishUnavailable ||
                        room.players.length < 2 ||
                        !room.players.every((p) => p.ready)
                      }
                      onPress={() =>
                        void live.run("room_start", { roomId: room.id })
                      }
                    />
                  )}
                  <Txt color={theme.muted} size={12}>
                    {room.players.length < 2
                      ? tr("live.needPlayers")
                      : !room.players.every((p) => p.ready)
                        ? tr("live.needReady")
                        : tr("live.allReady")}
                  </Txt>
                </Card>
                <Card style={{ gap: 12 }}>
                  <Txt size={18} weight="heavy">
                    {host ? tr("live.prepare") : tr("live.settings")}
                  </Txt>
                  <Txt color={theme.muted}>
                    {tr("live.settings.summary", {
                      seconds: room.settings.seconds,
                      players: room.players.length,
                    })}
                  </Txt>
                  {host && (
                    <Button
                      title={
                        showSettings
                          ? tr("live.settings.hide")
                          : tr("live.settings.edit")
                      }
                      compact
                      variant="outline"
                      onPress={() => setShowSettings(!showSettings)}
                    />
                  )}
                  {host && showSettings ? (
                    <>
                      <Txt weight="bold">{tr("live.category")}</Txt>
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          gap: 8,
                        }}
                      >
                        {[
                          { id: "mixed", title: "Karma" },
                          ...learningTopicsV1,
                        ].map((t) => {
                          const selected = room.settings.topic === t.id,
                            enabled = available({
                              ...room.settings,
                              topic: t.id,
                            });
                          return (
                            <Tap
                              key={t.id}
                              role="radio"
                              selected={selected}
                              label={tr("live.category.label", {
                                title: liveTopicTitle(t.id, language),
                                unavailable: !enabled
                                  ? tr("live.category.unavailable")
                                  : "",
                              })}
                              disabled={live.busy || !enabled}
                              onPress={() =>
                                change({ ...room.settings, topic: t.id })
                              }
                              style={{
                                padding: 12,
                                borderRadius: 16,
                                borderWidth: selected ? 2 : 1,
                                borderColor: selected
                                  ? theme.accent
                                  : theme.border,
                                backgroundColor: selected
                                  ? theme.mintSurface
                                  : theme.mintSurface,
                              }}
                            >
                              <Txt
                                weight={selected ? "heavy" : "bold"}
                                color={selected ? theme.accent : theme.text}
                              >
                                {liveTopicTitle(t.id, language)}
                              </Txt>
                            </Tap>
                          );
                        })}
                      </View>
                      <Txt weight="bold">{tr("live.level")}</Txt>
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          gap: 8,
                        }}
                      >
                        {liveLevels.map((level) => {
                          const selected = room.settings.level === level,
                            enabled = available({ ...room.settings, level });
                          return (
                            <Tap
                              key={level}
                              role="radio"
                              selected={selected}
                              label={tr("live.level.label", {
                                title: liveLevelTitle(level, language),
                                unavailable: !enabled
                                  ? tr("live.level.unavailable")
                                  : "",
                              })}
                              disabled={live.busy || !enabled}
                              onPress={() =>
                                change({ ...room.settings, level })
                              }
                              style={{
                                padding: 12,
                                borderRadius: 16,
                                borderWidth: 2,
                                borderColor: selected
                                  ? theme.accent
                                  : theme.border,
                                backgroundColor: selected
                                  ? theme.mintSurface
                                  : theme.panel,
                              }}
                            >
                              <Txt
                                color={selected ? theme.accent : theme.text}
                                weight="bold"
                              >
                                {liveLevelTitle(level, language)}
                              </Txt>
                            </Tap>
                          );
                        })}
                      </View>
                      <Txt weight="bold">{tr("live.count")}</Txt>
                      <View style={[s.row, { gap: 10 }]}>
                        {liveCounts.map((count) => (
                          <Button
                            key={count}
                            title={tr("live.questions", { count })}
                            compact
                            variant={
                              room.settings.count === count
                                ? "mustard"
                                : "outline"
                            }
                            style={{ flex: 1 }}
                            disabled={
                              live.busy ||
                              !available({ ...room.settings, count })
                            }
                            onPress={() => change({ ...room.settings, count })}
                          />
                        ))}
                      </View>
                      <Txt size={12} color={theme.muted}>
                        {tr("live.available.detail")}
                      </Txt>
                    </>
                  ) : (
                    <Txt size={18} weight="heavy" color={theme.accent}>
                      {liveTopicTitle(room.settings.topic, language)} ·{" "}
                      {liveLevelTitle(room.settings.level, language)} ·{" "}
                      {tr("live.questions", { count: room.settings.count })}
                    </Txt>
                  )}
                </Card>
              </>
            ) : room.state === "countdown" ? (
              <Jewel>
                <Txt color={theme.text} size={18} weight="heavy">
                  {tr("live.countdown.ready")}
                </Txt>
                <View style={{ alignItems: "center" }}>
                  <Medal size={150} />
                  <Txt
                    color={theme.accent}
                    size={76}
                    weight="heavy"
                    accessibilityLiveRegion="polite"
                  >
                    {remaining?.phase === "countdown"
                      ? remaining.seconds
                      : tr("live.countdown.start")}
                  </Txt>
                </View>
                <Txt color={theme.text} style={{ textAlign: "center" }}>
                  {tr("live.countdown.detail")}
                </Txt>
              </Jewel>
            ) : room.state === "playing" && room.phase === "waiting" ? (
              <Card style={{ gap: 12 }}>
                <Txt size={20} weight="heavy" accessibilityRole="header">
                  {tr("live.finished.title")}
                </Txt>
                <Txt accessibilityLiveRegion="polite">
                  {tr("live.finished.wait")}
                </Txt>
                <Txt color={theme.muted}>
                  {tr("live.finished.count", {
                    count: room.players.filter((p) => p.finished).length,
                    total: room.players.length,
                  })}
                </Txt>
              </Card>
            ) : room.state === "playing" && room.question ? (
              !presentation ? (
                <Card>
                  <Txt accessibilityRole="alert">
                    {tr("language.unavailable")}
                  </Txt>
                </Card>
              ) : (
                <>
                  <Jewel>
                    <View
                      style={[
                        s.row,
                        { justifyContent: "space-between", gap: 12 },
                      ]}
                    >
                      <Txt color={theme.text} weight="heavy" size={19}>
                        {tr("live.question", {
                          number: room.position,
                          total: room.settings.count,
                        })}
                      </Txt>
                      <View
                        style={[
                          s.row,
                          {
                            gap: 6,
                            backgroundColor: theme.mintSurface,
                            padding: 10,
                            borderRadius: 20,
                          },
                        ]}
                      >
                        <Icon name="clock" color={theme.accent} />
                        <Txt size={18} weight="heavy" color={theme.accent}>
                          {room.phase === "answer"
                            ? Math.max(
                                0,
                                Math.ceil(
                                  (Date.parse(room.deadline!) - live.now) /
                                    1000,
                                ),
                              )
                            : Math.max(
                                0,
                                Math.ceil(
                                  (Date.parse(room.nextAt!) - live.now) / 1000,
                                ),
                              )}
                        </Txt>
                      </View>
                    </View>
                    <Txt color={theme.accent} size={12}>
                      {presentLiveText(language, live.connection)} ·{" "}
                      {room.pacingVersion === 1
                        ? tr("live.finished.count", {
                            count: room.players.filter((p) => p.finished)
                              .length,
                            total: room.players.length,
                          })
                        : tr("live.answered", {
                            count: room.players.filter((p) => p.answered)
                              .length,
                            total: room.players.length,
                          })}
                    </Txt>
                  </Jewel>
                  <Card
                    style={{
                      backgroundColor: "transparent",
                      borderColor: "transparent",
                      gap: 14,
                      paddingVertical: 20,
                    }}
                  >
                    <Txt
                      accessibilityRole="header"
                      color={theme.text}
                      size={21}
                      weight="semibold"
                      face="body"
                      style={{ lineHeight: 31 }}
                    >
                      {presentation.question.prompt}
                    </Txt>
                  </Card>
                  <View style={{ gap: 12 }}>
                    {presentation.question.options.map((option, i) => {
                      const chosen =
                          (room.answer?.optionId ?? live.pending?.optionId) ===
                          option.id,
                        correct = room.review?.correctOptionId === option.id,
                        wrong = !!room.review && chosen && !correct;
                      return (
                        <Arrive key={`${room.position}:${option.id}`} order={i}>
                          <Tap
                            label={tr("live.answer.label", {
                              letter: String.fromCharCode(65 + i),
                              text: option.text,
                              chosen: chosen ? tr("live.chosen.suffix") : "",
                              correct: correct ? tr("live.correct.suffix") : "",
                            })}
                            disabled={
                              live.busy ||
                              !!room.answer ||
                              !!live.pending ||
                              room.phase !== "answer" ||
                              live.stale ||
                              live.now >= Date.parse(room.deadline!)
                            }
                            selected={chosen}
                            onPress={() => void live.send(option.id)}
                            style={{
                              borderRadius: 20,
                              overflow: "hidden",
                              borderWidth: chosen || correct ? 2 : 1,
                              borderColor: correct
                                ? theme.success
                                : wrong
                                  ? theme.danger
                                  : chosen
                                    ? theme.accent
                                    : theme.border,
                              opacity: 1,
                              boxShadow: shadows.card,
                            }}
                          >
                            <View
                              style={{
                                padding: 14,
                                backgroundColor: correct
                                  ? theme.success
                                  : wrong
                                    ? theme.dangerSurface
                                    : theme.card,
                                minHeight: 64,
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 13,
                              }}
                            >
                              <View
                                style={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: 17,
                                  alignItems: "center",
                                  justifyContent: "center",
                                  backgroundColor: correct
                                    ? theme.success
                                    : theme.panel,
                                }}
                              >
                                <Txt
                                  color={
                                    correct
                                      ? theme.dark
                                        ? c.navy
                                        : c.white
                                      : theme.text
                                  }
                                  size={14}
                                  weight="heavy"
                                >
                                  {String.fromCharCode(65 + i)}
                                </Txt>
                              </View>
                              <Txt
                                color={
                                  correct
                                    ? theme.dark
                                      ? c.navy
                                      : c.white
                                    : theme.text
                                }
                                weight="bold"
                                size={15}
                                style={{ flex: 1 }}
                              >
                                {option.text}
                              </Txt>
                              {(correct || chosen) && (
                                <Icon
                                  name={
                                    correct
                                      ? "check-circle"
                                      : wrong
                                        ? "x-circle"
                                        : "lock"
                                  }
                                  color={
                                    correct
                                      ? theme.dark
                                        ? c.navy
                                        : c.white
                                      : theme.text
                                  }
                                />
                              )}
                            </View>
                          </Tap>
                        </Arrive>
                      );
                    })}
                  </View>
                  {room.review ? (
                    <AnswerSplash
                      key={`${room.id}:${room.position}`}
                      inline
                      reduced={reduced}
                      tone={
                        !room.answer
                          ? "timeout"
                          : room.answer.optionId === room.review.correctOptionId
                            ? "right"
                            : "wrong"
                      }
                      title={tr(
                        !room.answer
                          ? "quiz.feedback.timeout"
                          : room.answer.optionId === room.review.correctOptionId
                            ? "quiz.feedback.correct"
                            : "quiz.feedback.wrong",
                      )}
                      points={
                        room.answer?.optionId === room.review.correctOptionId
                          ? tr("quiz.feedback.points", { points: 100 })
                          : undefined
                      }
                    />
                  ) : (
                    <Txt
                      accessibilityLiveRegion="polite"
                      weight="bold"
                      color={theme.accent}
                    >
                      {room.answer
                        ? tr("live.answer.locked")
                        : live.pending
                          ? tr("live.answer.pending")
                          : live.stale
                            ? tr("live.connection.refresh")
                            : live.now >= Date.parse(room.deadline!)
                              ? tr("live.answer.timeout")
                              : tr("live.answer.choose")}
                    </Txt>
                  )}
                  {!!live.pending && !room.answer && (
                    <Button
                      title={tr("live.answer.retry")}
                      disabled={
                        live.busy || live.now >= Date.parse(room.deadline!)
                      }
                      variant="outline"
                      onPress={() => void live.send()}
                    />
                  )}
                  {presentation.review && (
                    <Review review={presentation.review} />
                  )}
                </>
              )
            ) : completed ? (
              <>
                <Celebration
                  enabled={
                    typeof me?.correct === "number" &&
                    me.correct / room.settings.count >= 0.8
                  }
                />
                <Jewel>
                  <View style={{ alignItems: "center" }}>
                    {typeof me?.correct === "number" && (
                      <RoundResultBadge
                        key={room.id}
                        correct={me.correct}
                        total={room.settings.count}
                      />
                    )}
                    <Txt color={theme.accent} size={17} weight="heavy">
                      {me?.won
                        ? tr("live.win")
                        : me?.rank === 1
                          ? tr("live.tie")
                          : tr("live.learned")}
                    </Txt>
                    <Txt color={theme.text} style={{ textAlign: "center" }}>
                      {tr("live.result.detail")}
                    </Txt>
                  </View>
                  <Podium players={room.players} />
                </Jewel>
                <Card
                  style={{
                    gap: 13,
                    borderColor: c.gold,
                    backgroundColor: theme.goldSurface,
                  }}
                >
                  <Txt size={23} weight="heavy">
                    {tr("live.yourRound")}
                  </Txt>
                  <Txt size={32} weight="heavy" color={theme.goldInk}>
                    {tr("live.score", {
                      score: me?.score ?? 0,
                      total: room.settings.count * 100,
                    })}
                  </Txt>
                  <Txt>
                    {tr("live.stats", {
                      correct: me?.correct ?? 0,
                      wrong: me?.wrong ?? 0,
                      unanswered: me?.unanswered ?? 0,
                    })}
                  </Txt>
                  <Txt color={theme.accent} weight="heavy">
                    +{room.reward?.xp ?? 0} XP
                    {room.reward?.bonus
                      ? tr("live.bonus", { xp: room.reward.bonus })
                      : ""}
                  </Txt>
                  {room.reward && !room.reward.credited && (
                    <Txt size={12}>{tr("live.reward.limit")}</Txt>
                  )}
                  <Txt size={12} color={theme.muted}>
                    {tr("live.reward.saved")}
                  </Txt>
                  {room.reward?.newBadges.map((id) => (
                    <Txt key={id} weight="bold" color={theme.goldInk}>
                      ★ {liveBadgeTitle(id, language)}
                    </Txt>
                  ))}
                </Card>
                <Card style={{ gap: 13 }}>
                  <Txt size={18} weight="heavy">
                    {tr("live.result.table")}
                  </Txt>
                  {[...room.players]
                    .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))
                    .map((p) => (
                      <View
                        key={p.id}
                        style={[
                          s.row,
                          {
                            gap: 12,
                            padding: 10,
                            backgroundColor:
                              p.id === actor ? theme.mintSurface : theme.panel,
                            borderRadius: 16,
                          },
                        ]}
                      >
                        <Txt size={18} color={theme.goldInk} weight="heavy">
                          {p.rank}.
                        </Txt>
                        <Avatar variant={p.avatar} size={42} />
                        <View style={{ flex: 1 }}>
                          <Txt weight="bold">{p.name}</Txt>
                          <Txt size={12} color={theme.muted}>
                            @{p.username} ·{" "}
                            {tr("live.stats.row", {
                              correct: p.correct ?? "",
                              wrong: p.wrong ?? "",
                              unanswered: p.unanswered ?? "",
                            })}
                          </Txt>
                        </View>
                        <Txt weight="heavy" size={18}>
                          {p.score}
                        </Txt>
                      </View>
                    ))}
                </Card>
                <Button
                  title={tr("live.replay")}
                  icon="refresh-cw"
                  variant="green"
                  disabled={live.busy || englishUnavailable}
                  onPress={() => {
                    setShowReview(false);
                    void live.create();
                  }}
                />
                <Button
                  title={
                    showReview ? tr("live.review.hide") : tr("live.review.show")
                  }
                  icon="book-open"
                  variant="outline"
                  onPress={() => setShowReview(!showReview)}
                />
                {showReview &&
                  room.history.map((h) => {
                    try {
                      const question = localizedLiveQuestion(
                        room,
                        h.question,
                        questionLanguage,
                      );
                      const review = localizedLiveReview(
                        room,
                        h.question,
                        h,
                        questionLanguage,
                      );
                      return (
                        <Card key={h.position} style={{ gap: 12 }}>
                          <Txt weight="heavy" size={18}>
                            {h.position}. {question.prompt}
                          </Txt>
                          <Txt color={theme.muted}>
                            {tr("live.selection")}{" "}
                            {question.options.find((o) => o.id === h.optionId)
                              ?.text ?? tr("live.unanswered")}{" "}
                            {tr("live.correctAnswer")}{" "}
                            {
                              question.options.find(
                                (o) => o.id === h.correctOptionId,
                              )?.text
                            }
                          </Txt>
                          <Review review={review} />
                        </Card>
                      );
                    } catch (error) {
                      if (!(error instanceof TranslationUnavailable))
                        throw error;
                      return (
                        <Card key={h.position}>
                          <Txt>{tr("language.unavailable")}</Txt>
                        </Card>
                      );
                    }
                  })}
              </>
            ) : (
              <Jewel>
                <Icon name="lock" color={theme.accent} size={44} />
                <Txt color={theme.text} size={18} weight="heavy">
                  {room.state === "expired"
                    ? tr("live.expired")
                    : tr("live.closed")}
                </Txt>
                <Txt color={theme.text}>{tr("live.closed.detail")}</Txt>
                <Button
                  title={tr("live.newRoom")}
                  icon="plus"
                  variant="mustard"
                  disabled={live.busy || englishUnavailable}
                  onPress={() => void live.create()}
                />
              </Jewel>
            )}
            {active && (
              <Button
                title={tr("live.leave")}
                icon="log-out"
                variant="outline"
                disabled={live.busy}
                onPress={() => {
                  setGoHome(false);
                  setConfirm(true);
                }}
              />
            )}
          </>
        )}
        <Button
          title={tr("live.home")}
          icon="home"
          variant="outline"
          onPress={() => {
            if (active) {
              setGoHome(true);
              setConfirm(true);
            } else router.push("/");
          }}
        />
      </View>
      <Dialog
        visible={confirm}
        title={tr("live.leave.title")}
        onClose={() => setConfirm(false)}
      >
        <View style={{ gap: 14 }}>
          <Txt>{host ? tr("live.leave.host") : tr("live.leave.player")}</Txt>
          <Button
            title={tr("live.leave")}
            variant="green"
            onPress={() => {
              setConfirm(false);
              void live.leave().then((left) => {
                if (left && goHome) router.push("/");
              });
            }}
          />
          <Button
            title={tr("live.cancel")}
            variant="outline"
            onPress={() => setConfirm(false)}
          />
        </View>
      </Dialog>
    </Page>
  );
}
