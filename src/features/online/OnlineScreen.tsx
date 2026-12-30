import { displayExplanation } from "../../localization/questions/explanation";
import { GameIllustration } from "../../components/game/GameIllustration";
import { useRoundLanguage } from "../../localization/useRoundLanguage";
import {
  localizedMatchQuestion,
  localizedMatchReview,
} from "../../localization/questions/async-presentation";
import {
  englishContentReady,
  TranslationUnavailable,
} from "../../localization/questions/catalog";
import { presentSocialText } from "../../localization/social-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import { presentAuthText } from "../../localization/auth-presentation";
import { OnlineQuestionTimer } from "./OnlineQuestionTimer";
import { AppleSignInButton } from "./AppleSignInButton";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { clearGoogleAttempt } from "./googleAuth";
import { RoundResultBadge } from "../results/RoundResultBadge";
import { useAudioObservation } from "../audio/useAudioObservation";
import { duelAudioCues } from "../audio/events";
import { Feedback, FeedbackDialog } from "../../components/ui/FeedbackDialog";
import { passwordError, validEmail } from "./account";
import { useInbox } from "./InboxProvider";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform, Share, TextInput, View } from "react-native";
import * as Linking from "expo-linking";
import { randomUUID } from "expo-crypto";
import { Redirect, useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Button,
  Card,
  Chip,
  Dialog,
  IconButton,
  Page,
  Tap,
  Txt,
  s,
} from "../../components/ui";
import { colors as c, radius, useTheme } from "../../theme/tokens";
import {
  OnlineError,
  onlineConfigured,
  onlineMessage,
  onlineRequest,
} from "./client";
import { useOnlineAuth } from "./OnlineProvider";
import { OnlineMatch, OnlineSelf, PendingAnswer } from "./types";

const contentScopeLabel: Record<OnlineMatch["scope"], string> = {
  synthetic_test: "Geliştirme soru havuzu",
  owner_approved_v13: "Sunucuda doğrulanan yarışma",
  "bank-v72": "Sunucuda doğrulanan yarışma",
  "bank-v73": "Sunucuda doğrulanan yarışma",
  "bank-v74": "Sunucuda doğrulanan yarışma",
};

const pendingKey = (actor: string, match: string) =>
  `@anla-quiz-online/pending/v1/${actor}/${match}`;
function parseInvite(value: string) {
  const raw = value.trim();
  if (/^[0-9a-f]{64}$/.test(raw)) return raw;
  try {
    const token = new URL(raw).searchParams.get("invite");
    return token && /^[0-9a-f]{64}$/.test(token) ? token : null;
  } catch {
    return null;
  }
}
const stateLabel: Record<OnlineMatch["state"], string> = {
  created: "Hazır",
  waiting_for_opponent: "Davet hazır",
  in_progress: "Tur oynanıyor",
  waiting_for_result: "Rakip bekleniyor",
  completed: "Tamamlandı",
  expired: "Süresi doldu",
  cancelled: "İptal edildi",
};

export function OnlineScreen() {
  useEffect(() => {
    if (Platform.OS !== "web") return;
    // Returning from the provider (including the browser's back/forward cache)
    // cancels its verifier before a different email authentication flow starts.
    const cancel = () => void clearGoogleAttempt().catch(() => {});
    cancel();
    window.addEventListener("pageshow", cancel);
    return () => window.removeEventListener("pageshow", cancel);
  }, []);
  const { session } = useOnlineAuth();
  const { returnTo, invite, match } = useLocalSearchParams<{
    returnTo?: string;
    invite?: string;
    match?: string;
  }>();
  // Fixed internal return targets only; never redirect to an arbitrary URL.
  if (session && returnTo === "account-delete" && !invite && !match)
    return <Redirect href="/account-delete" />;
  // Legacy asynchronous invitations keep priority.
  if (session && returnTo === "live" && !invite && !match)
    return <Redirect href="/live" />;
  if (session && returnTo === "meclis" && !invite && !match)
    return <Redirect href="/meclis" />;
  return <OnlineAccountScreen key={session?.user.id ?? "guest"} />;
}
function OnlineAccountScreen() {
  const { language, locale, t } = useLanguage();
  const router = useRouter();
  const theme = useTheme();
  const auth = useOnlineAuth();
  const inbox = useInbox();
  const { invite: incoming, match: incomingMatch } = useLocalSearchParams<{
    invite?: string;
    match?: string;
  }>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [register, setRegister] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [invitationInput, setInvitation] = useState<string | null>(null);
  const invitation = invitationInput ?? incoming ?? "";
  const [shareLink, setShareLink] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [self, setSelf] = useState<OnlineSelf | null>(null);
  const [match, setMatch] = useState<OnlineMatch | null>(null);
  const matchRef = useRef<OnlineMatch | null>(null);
  const [pending, setPending] = useState<PendingAnswer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cancel, setCancel] = useState(false);
  const [review, setReview] = useState(false);
  const lock = useRef(false);
  const actor = auth.session?.user.id;
  useAudioObservation(
    match
      ? {
          id: `${actor}:${match.id}`,
          answers: match.answers.length,
          completed: match.state === "completed",
          perfect:
            match.players.find((p) => p.slot === match.slot)?.correct === 10,
        }
      : null,
    duelAudioCues,
  );
  const actorRef = useRef(actor);

  const run = async (action: () => Promise<void>, accountAction = false) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await action();
    } catch (e) {
      const text =
        e instanceof OnlineError
          ? onlineMessage(e)
          : e instanceof Error
            ? e.message
            : "İşlem tamamlanamadı.";
      setError(text);
      if (accountAction)
        setFeedback({
          tone: "error",
          title: "Hesap İşlemi Tamamlanamadı",
          message: text,
        });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const accept = useCallback(async (next: OnlineMatch, expected: string) => {
    if (actorRef.current !== expected) return;
    if (
      matchRef.current?.id === next.id &&
      matchRef.current.revision > next.revision
    )
      return;
    matchRef.current = next;
    setMatch(next);
    setReview(false);
    setShowInvite(false);
    if (next.inviteToken)
      setShareLink(
        Linking.createURL("/online", {
          queryParams: { invite: next.inviteToken },
        }),
      );
    const stored = await AsyncStorage.getItem(pendingKey(expected, next.id));
    if (actorRef.current !== expected) return;
    if (!stored) {
      setPending(null);
      return;
    }
    const value: unknown = JSON.parse(stored);
    if (
      !value ||
      typeof value !== "object" ||
      !("matchId" in value) ||
      value.matchId !== next.id ||
      !("requestId" in value) ||
      typeof value.requestId !== "string" ||
      !/^[a-f0-9-]{36}$/.test(value.requestId) ||
      !("position" in value) ||
      !Number.isInteger(value.position) ||
      Number(value.position) < 1 ||
      Number(value.position) > 10 ||
      !("optionId" in value) ||
      !["a", "b", "c", "d"].includes(String(value.optionId))
    )
      throw new Error(
        "Bekleyen çevrimiçi yanıt kaydı bozuk. Sunucu kayıtları değiştirilmedi.",
      );
    const answer = value as PendingAnswer;
    if (
      next.answers.some(
        (a) =>
          a.requestId === answer.requestId || a.position === answer.position,
      )
    ) {
      await AsyncStorage.removeItem(pendingKey(expected, next.id));
      setPending(null);
    } else setPending(answer);
  }, []);
  const refresh = async () => {
    if (!actor || !match) return;
    await accept(
      await onlineRequest<OnlineMatch>("get", { matchId: match.id }, actor),
      actor,
    );
  };
  useEffect(() => {
    actorRef.current = actor;
    if (!actor || !inbox.ready) return;
    let current = true;
    void onlineRequest<OnlineSelf>("self", {}, actor)
      .then((data) => {
        if (current && actorRef.current === actor) {
          setSelf(data);
        }
      })
      .catch((e) => {
        if (current) setError(onlineMessage(e));
      });
    if (incomingMatch) {
      void onlineRequest<OnlineMatch>("get", { matchId: incomingMatch }, actor)
        .then(async (next) => {
          if (current) await accept(next, actor);
        })
        .catch((e) => {
          if (current) setError(onlineMessage(e));
        });
    }
    return () => {
      current = false;
      actorRef.current = undefined;
    };
  }, [actor, incomingMatch, inbox.ready, accept]);

  useEffect(() => {
    const matchId = match?.id;
    if (!actor || !matchId) return;
    let alive = true;
    const timer = setTimeout(() => {
      onlineRequest<OnlineMatch>("get", { matchId }, actor)
        .then(async (next) => {
          if (alive) await accept(next, actor);
        })
        .catch((e) => {
          if (alive) setError(onlineMessage(e));
        });
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [actor, match?.id, inbox.notifications, accept]);

  const expireQuestion = useCallback(() => {
    const current = matchRef.current;
    const expected = actorRef.current;
    if (!current || !expected || lock.current || current.finished) return;
    lock.current = true;
    void onlineRequest<OnlineMatch>(
      "expire",
      {
        matchId: current.id,
        position: current.answers.length + 1,
        requestId: randomUUID(),
      },
      expected,
    )
      .then((next) => accept(next, expected))
      .catch(async (error: unknown) => {
        if (actorRef.current !== expected) return;
        if (error instanceof OnlineError && error.code === "ANSWER_NOT_DUE") {
          await accept(
            await onlineRequest<OnlineMatch>(
              "get",
              { matchId: current.id },
              expected,
            ),
            expected,
          );
        } else setError(onlineMessage(error));
      })
      .catch(() => {
        if (actorRef.current === expected)
          setError("Bağlantını kontrol edip güncel soruyu yenile.");
      })
      .finally(() => {
        lock.current = false;
      });
  }, [accept]);
  const act = async (
    operation: "get" | "start" | "invite" | "cancel",
    id = match?.id,
  ) => {
    if (!actor || !id) return;
    await accept(
      await onlineRequest<OnlineMatch>(operation, { matchId: id }, actor),
      actor,
    );
  };
  const createMatch = async () => {
    if (!actor) return;
    const storageKey = `@anla-quiz-online/create/v1/${actor}`;
    const previous = await AsyncStorage.getItem(storageKey);
    const requestId =
      previous && /^[a-f0-9-]{36}$/.test(previous) ? previous : randomUUID();
    await AsyncStorage.setItem(storageKey, requestId);
    const next = await onlineRequest<OnlineMatch>(
      "create",
      { requestId },
      actor,
    );
    if (actorRef.current !== actor) return;
    await AsyncStorage.removeItem(storageKey);
    setShareLink("");
    await accept(next, actor);
  };
  const send = async (answer: PendingAnswer) => {
    if (!actor) return;
    // This account-bound request survives an ambiguous network failure. No new
    // request id or new choice is generated when the same answer is retried.
    await AsyncStorage.setItem(
      pendingKey(actor, answer.matchId),
      JSON.stringify(answer),
    );
    if (actorRef.current !== actor) return;
    setPending(answer);
    const next = await onlineRequest<OnlineMatch>("answer", answer, actor);
    if (actorRef.current !== actor) return;
    await AsyncStorage.removeItem(pendingKey(actor, answer.matchId));
    setPending(null);
    await accept(next, actor);
    setInfo("Yanıt sunucuya kaydedildi ve kilitlendi.");
  };
  const field = (
    label: string,
    value: string,
    update: (value: string) => void,
    secret = false,
  ) => (
    <View style={{ gap: 6 }}>
      <Txt weight="bold">{label}</Txt>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={update}
        secureTextEntry={secret}
        editable={!busy}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={label === t("auth.email") ? "email-address" : "default"}
        autoComplete={
          secret
            ? register
              ? "new-password"
              : "current-password"
            : label === t("auth.email")
              ? "email"
              : "off"
        }
        style={{
          minHeight: 52,
          padding: 14,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: radius.sm,
          color: theme.text,
          backgroundColor: theme.background,
          fontSize: 16,
        }}
      />
    </View>
  );
  const terminal =
    !!match && ["completed", "expired", "cancelled"].includes(match.state);
  const questionLanguage = useRoundLanguage(
    match?.started ? match.id : undefined,
    language,
  );
  const originalQuestion = match?.questions[match.answers.length];
  const question = useMemo(() => {
    if (!match || !originalQuestion) return undefined;
    try {
      return localizedMatchQuestion(match, originalQuestion, questionLanguage);
    } catch (error) {
      if (error instanceof TranslationUnavailable) return undefined;
      throw error;
    }
  }, [match, originalQuestion, questionLanguage]);
  const englishUnavailable = language === "en" && !englishContentReady;
  const playing = !!match?.started && !match.finished && !terminal;
  return (
    <Page
      title={t("auth.online.title")}
      scrollResetKey={
        match
          ? `${match.id}:${match.started}:${match.answers.length}:${match.state}`
          : "lobby"
      }
      subtitle={t("auth.online.subtitle")}
      right={
        <IconButton
          name="home"
          label={t("nav.home")}
          onPress={() => router.replace("/")}
        />
      }
    >
      <View style={{ gap: 18 }}>
        <Chip icon="shield">
          {match
            ? presentSocialText(language, contentScopeLabel[match.scope])
            : t("auth.online.verified")}
        </Chip>
        {!match && auth.session && (
          <View
            style={{
              borderRadius: radius.card,
              padding: 24,
              gap: 14,
              backgroundColor: theme.violetSurface,
              overflow: "hidden",
            }}
          >
            <GameIllustration
              name="social"
              size={180}
              style={{ height: 120, alignSelf: "center" }}
            />
            <Txt
              size={22}
              weight="heavy"
              color={theme.text}
              style={{ textAlign: "center" }}
            >
              {t("online.view.hero.title")}
            </Txt>
            <Txt color={theme.muted} style={{ textAlign: "center" }}>
              {t("online.view.hero.detail")}
            </Txt>
          </View>
        )}
        {!match && auth.session && (
          <Card>
            <Txt>{t("online.view.scope.detail")}</Txt>
          </Card>
        )}
        {!!inbox.error && (
          <Txt accessibilityRole="alert">
            {presentSocialText(language, inbox.error)}
          </Txt>
        )}
        {!!auth.notice && (
          <Txt accessibilityRole="alert">
            {presentAuthText(language, auth.notice)}
          </Txt>
        )}
        {!!error && !feedback && (
          <Card>
            <Txt color={c.danger} accessibilityRole="alert">
              {auth.session
                ? presentSocialText(language, error)
                : presentAuthText(language, error)}
            </Txt>
          </Card>
        )}
        {!!info && (
          <Txt
            color={theme.dark ? c.tealLight : c.successInk}
            accessibilityLiveRegion="polite"
          >
            {presentSocialText(language, info)}
          </Txt>
        )}
        {!onlineConfigured ? (
          <Card style={{ gap: 12 }}>
            <Txt weight="heavy" size={18}>
              {t("auth.online.unconfigured")}
            </Txt>
            <Txt>{t("auth.online.unconfiguredDetail")}</Txt>
          </Card>
        ) : !auth.ready ? (
          <Txt>{t("auth.session.checking")}</Txt>
        ) : !auth.session ? (
          <Card style={{ gap: 16 }}>
            <GameIllustration
              name="social"
              size={130}
              style={{ alignSelf: "center", height: 94 }}
            />
            <Txt size={18} weight="bold">
              {t("app.title")}
            </Txt>
            <Txt size={22} weight="heavy">
              {t(register ? "auth.register" : "auth.signIn")}
            </Txt>
            {register ? (
              <>
                {!auth.registrationEnabled && (
                  <Txt>{t("auth.registration.closed")}</Txt>
                )}
                {field(t("auth.email"), email, setEmail)}
                {field(t("auth.password"), password, setPassword, true)}
                {field(
                  t("auth.repeatPassword"),
                  confirmPassword,
                  setConfirmPassword,
                  true,
                )}
                <Txt size={12}>
                  {presentAuthText(
                    language,
                    passwordError(password) ?? "Şifre uygun.",
                  )}
                </Txt>
                <Button
                  title={t("auth.register.button")}
                  disabled={
                    busy ||
                    !auth.registrationEnabled ||
                    !validEmail(email) ||
                    !!passwordError(password) ||
                    password !== confirmPassword
                  }
                  onPress={() =>
                    void run(async () => {
                      await auth.signUp(email, password);
                      setPassword("");
                      setConfirmPassword("");
                      setFeedback({
                        tone: "information",
                        title: "Doğrulama Bekleniyor",
                        message:
                          "Kayıt isteğin alındı. Uygun bir hesap için gelen doğrulama e-postasındaki bağlantıyı aç. E-posta doğrulanmadan çevrimiçi hesabın etkinleşmez.",
                      });
                    }, true)
                  }
                />
                <Button
                  title={t("auth.verify.resend")}
                  variant="outline"
                  disabled={busy}
                  onPress={() =>
                    router.push({
                      pathname: "/online/verify-email",
                      params: { email },
                    })
                  }
                />
              </>
            ) : (
              <>
                {field(t("auth.email"), email, setEmail)}
                {field(t("auth.password"), password, setPassword, true)}
                <Button
                  title={t(busy ? "auth.signingIn" : "auth.signIn")}
                  disabled={busy || !email.trim() || !password}
                  onPress={() =>
                    void run(async () => {
                      await auth.signIn(email, password);
                      setPassword("");
                    }, true)
                  }
                />

                <Tap
                  label={t("auth.forgot")}
                  disabled={busy}
                  onPress={() =>
                    router.push({
                      pathname: "/online/forgot-password",
                      params: { email },
                    })
                  }
                  style={{ justifyContent: "center" }}
                >
                  <Txt size={14} color={theme.accent}>
                    {t("auth.forgot")}
                  </Txt>
                </Tap>
              </>
            )}
            <GoogleSignInButton
              busy={busy}
              enabled={auth.googleEnabled}
              // Callback errors have their own routed screen. Startup/cancel
              // errors stay inline here instead of opening a second modal over it.
              onPress={() => void run(() => auth.signInGoogle())}
            />
            <AppleSignInButton
              busy={busy}
              enabled={auth.appleEnabled}
              onPress={() => void run(() => auth.signInApple())}
            />
            <Tap
              label={t(
                register
                  ? "auth.signIn.switchLabel"
                  : "auth.register.switchLabel",
              )}
              disabled={busy}
              onPress={() => setRegister(!register)}
              style={{ justifyContent: "center", alignItems: "center" }}
            >
              <Txt size={14} color={theme.accent}>
                {t(register ? "auth.signIn.switch" : "auth.register.switch")}
              </Txt>
            </Tap>
            {!register && (
              <Tap
                label={t("auth.verify.mine")}
                disabled={busy}
                onPress={() =>
                  router.push({
                    pathname: "/online/verify-email",
                    params: { email },
                  })
                }
                style={{ justifyContent: "center", alignItems: "center" }}
              >
                <Txt size={12} color={theme.muted}>
                  {t("auth.verify.mine")}
                </Txt>
              </Tap>
            )}
          </Card>
        ) : (
          <>
            {!match && (
              <Card style={{ gap: 12 }}>
                <Button
                  title={t("nav.inbox")}
                  icon="bell"
                  variant="orange"
                  onPress={() => router.push("/online/inbox")}
                />
                <Txt weight="heavy" size={18}>
                  {t("online.view.profile")}
                </Txt>
                <Txt size={12}>
                  {t("online.view.email")}{" "}
                  {auth.session.user.email_confirmed_at
                    ? t("online.view.email.confirmed")
                    : t("online.view.email.pending")}{" "}
                  {t("online.view.account")}
                </Txt>
                <Button
                  title={t("online.view.privacy")}
                  icon="user"
                  onPress={() => router.push("/settings")}
                />
                <Button
                  title={t("online.view.players")}
                  icon="users"
                  variant="orange"
                  onPress={() => router.push("/online/players")}
                />
                <Button
                  title={t("online.view.signOut")}
                  variant="outline"
                  disabled={busy}
                  onPress={() => void run(auth.signOut)}
                />
              </Card>
            )}
            {!self && (
              <Button
                title={t("online.view.checkAccount")}
                variant="outline"
                disabled={busy}
                onPress={() =>
                  void run(async () => {
                    const data = await onlineRequest<OnlineSelf>(
                      "self",
                      {},
                      actor,
                    );
                    setSelf(data);
                  })
                }
              />
            )}
            {!!self && (
              <>
                {!match && (
                  <>
                    {englishUnavailable && (
                      <Txt>{t("language.unavailable")}</Txt>
                    )}
                    <Button
                      title={t("online.view.create")}
                      icon="zap"
                      variant="orange"
                      disabled={busy || englishUnavailable}
                      onPress={() => void run(createMatch)}
                    />
                    <Card style={{ gap: 12 }}>
                      <Txt size={18} weight="heavy">
                        {t("online.view.join.title")}
                      </Txt>
                      {field(
                        t("online.view.join.field"),
                        invitation,
                        setInvitation,
                      )}
                      <Button
                        title={t("online.view.join.button")}
                        variant="blue"
                        disabled={
                          busy || englishUnavailable || !parseInvite(invitation)
                        }
                        onPress={() =>
                          void run(async () => {
                            if (!actor) return;
                            await accept(
                              await onlineRequest<OnlineMatch>(
                                "join",
                                { token: parseInvite(invitation) },
                                actor,
                              ),
                              actor,
                            );
                            setInvitation("");
                            router.setParams({ invite: undefined });
                          })
                        }
                      />
                    </Card>
                    {self.matches.length > 0 && (
                      <Card style={{ gap: 12 }}>
                        <Txt size={18} weight="heavy">
                          {t("online.view.matches")}
                        </Txt>
                        {self.matches.map((item, index) => (
                          <Button
                            key={item.id}
                            title={`${index === 0 ? t("online.view.latest") : t("online.view.matchNumber", { number: index + 1 })} · ${presentSocialText(language, stateLabel[item.state])} · ${new Date(item.createdAt).toLocaleDateString(locale)}`}
                            variant="outline"
                            disabled={busy}
                            onPress={() => void run(() => act("get", item.id))}
                          />
                        ))}
                      </Card>
                    )}
                  </>
                )}
                {!!match && (
                  <>
                    {playing || match.state === "completed" ? (
                      <View
                        style={[s.row, { justifyContent: "space-between" }]}
                      >
                        <Txt weight="bold">
                          {t("online.view.player", {
                            slot: match.slot.toUpperCase(),
                          })}{" "}
                          ·{" "}
                          {match.state === "completed"
                            ? t("online.view.result.verified")
                            : t("online.view.round.server")}
                        </Txt>
                        <IconButton
                          name="refresh-cw"
                          label={t("online.view.refresh")}
                          onPress={() => void run(refresh)}
                        />
                      </View>
                    ) : (
                      <Card style={{ gap: 10 }}>
                        <Txt size={18} weight="heavy">
                          {presentSocialText(language, stateLabel[match.state])}
                        </Txt>
                        <Txt>
                          {t("online.view.playingAs", {
                            slot: match.slot.toUpperCase(),
                          })}
                        </Txt>
                        <Txt size={12}>
                          {t("online.view.deadline")}{" "}
                          {new Date(match.expiresAt).toLocaleString(locale)} ·
                          {t("online.view.serverTime")}
                        </Txt>
                        <Button
                          title={t("online.view.refresh")}
                          variant="outline"
                          disabled={busy}
                          onPress={() => void run(refresh)}
                        />
                      </Card>
                    )}
                    {match.slot === "a" &&
                      match.players.length < 2 &&
                      !playing &&
                      !terminal && (
                        <Card style={{ gap: 12 }}>
                          <Txt weight="heavy" size={18}>
                            {t("online.view.invite.title")}
                          </Txt>
                          <Txt>{t("online.view.invite.detail")}</Txt>
                          {!!shareLink && (
                            <>
                              {showInvite && (
                                <Txt selectable size={12}>
                                  {shareLink}
                                </Txt>
                              )}
                              <Button
                                title={
                                  showInvite
                                    ? t("online.view.invite.hide")
                                    : t("online.view.invite.show")
                                }
                                variant="outline"
                                onPress={() => setShowInvite(!showInvite)}
                              />
                              <Button
                                title={t("online.view.invite.share")}
                                variant="blue"
                                disabled={busy}
                                onPress={() =>
                                  void run(async () => {
                                    await Share.share({ message: shareLink });
                                  })
                                }
                              />
                            </>
                          )}
                          <Button
                            title={
                              shareLink
                                ? t("online.view.invite.replace")
                                : t("online.view.invite.new")
                            }
                            variant="outline"
                            disabled={busy}
                            onPress={() => void run(() => act("invite"))}
                          />
                        </Card>
                      )}
                    {!terminal && !match.started && (
                      <Button
                        title={t("online.view.start", {
                          slot: match.slot.toUpperCase(),
                        })}
                        variant="orange"
                        disabled={
                          busy ||
                          englishUnavailable ||
                          (match.slot === "b" &&
                            !match.direct &&
                            !match.players.find((p) => p.slot === "a")
                              ?.finished)
                        }
                        onPress={() => void run(() => act("start"))}
                      />
                    )}
                    {!terminal &&
                      match.started &&
                      !match.finished &&
                      originalQuestion &&
                      !question && (
                        <Card>
                          <Txt accessibilityRole="alert">
                            {t("language.unavailable")}
                          </Txt>
                        </Card>
                      )}
                    {playing && questionLanguage !== language && (
                      <Txt>{t("language.roundNotice")}</Txt>
                    )}
                    {!terminal &&
                      match.started &&
                      !match.finished &&
                      !!question && (
                        <>
                          <View style={s.row}>
                            <Txt weight="heavy">
                              {t("online.view.question", {
                                number: match.answers.length + 1,
                              })}
                            </Txt>
                            {!!match.answerSeconds &&
                              !!match.questionOpenedAt &&
                              !!match.serverNow && (
                                <OnlineQuestionTimer
                                  match={match}
                                  onExpire={expireQuestion}
                                />
                              )}
                          </View>
                          <View style={[s.row, { gap: 4 }]}>
                            {Array.from({ length: 10 }, (_, i) => (
                              <View
                                key={i}
                                style={{
                                  flex: 1,
                                  height: 7,
                                  borderRadius: 4,
                                  backgroundColor:
                                    i < match.answers.length
                                      ? c.emerald
                                      : c.creamBorder,
                                }}
                              />
                            ))}
                          </View>
                          <Card
                            style={{
                              paddingVertical: 30,
                              borderWidth: 1,
                              borderColor: c.creamBorder,
                            }}
                          >
                            <Txt
                              size={19}
                              weight="heavy"
                              style={{ textAlign: "center" }}
                            >
                              {question.prompt}
                            </Txt>
                          </Card>
                          {question.options.map((option, i) => (
                            <Tap
                              key={option.id}
                              label={`${String.fromCharCode(65 + i)} — ${option.text}`}
                              disabled={busy || !!pending}
                              onPress={() =>
                                void run(() =>
                                  send({
                                    matchId: match.id,
                                    position: match.answers.length + 1,
                                    optionId: option.id,
                                    requestId: randomUUID(),
                                  }),
                                )
                              }
                              style={{
                                minHeight: 48,
                                borderWidth: 1,
                                borderRadius: radius.md,
                                borderColor:
                                  pending?.optionId === option.id
                                    ? c.blue
                                    : theme.border,
                                backgroundColor: theme.card,
                                padding: 10,
                              }}
                            >
                              <View style={s.row}>
                                <Txt
                                  weight="heavy"
                                  color={theme.dark ? c.tealLight : c.teal}
                                >
                                  {String.fromCharCode(65 + i)}
                                </Txt>
                                <Txt
                                  size={15}
                                  weight="bold"
                                  style={{ flex: 1, minWidth: 0 }}
                                >
                                  {option.text}
                                </Txt>
                              </View>
                            </Tap>
                          ))}
                        </>
                      )}
                    {!!pending && !terminal && (
                      <Card style={{ gap: 12 }}>
                        <Txt>{t("online.view.pending")}</Txt>
                        <Button
                          title={t("online.view.retryAnswer")}
                          disabled={busy}
                          onPress={() => void run(() => send(pending))}
                        />
                      </Card>
                    )}
                    {!terminal && match.finished && (
                      <Card>
                        <Txt size={18} weight="heavy">
                          {t("online.view.finished")}
                        </Txt>
                        <Txt>{t("online.view.waiting")}</Txt>
                      </Card>
                    )}
                    {match.state === "completed" && (
                      <>
                        <View
                          style={{
                            padding: 24,
                            backgroundColor: theme.mintSurface,
                            borderRadius: radius.card,
                            alignItems: "center",
                            gap: 12,
                          }}
                        >
                          {match.players
                            .filter(
                              (p) =>
                                p.slot === match.slot &&
                                typeof p.correct === "number",
                            )
                            .map((p) => (
                              <RoundResultBadge
                                key={match.id}
                                correct={p.correct!}
                                total={match.questions.length}
                              />
                            ))}
                          <Txt weight="heavy" size={22} color={theme.accent}>
                            {match.result?.winner === "tie"
                              ? t("online.view.tie")
                              : t("online.view.winner", {
                                  slot:
                                    match.result?.winner.toUpperCase() ?? "",
                                })}
                          </Txt>
                          <Txt color={theme.text}>{t("online.view.final")}</Txt>
                        </View>
                        {match.players.map((p) => (
                          <Card key={p.slot} style={{ gap: 6 }}>
                            <Txt weight="heavy" size={19}>
                              {p.name} ·{" "}
                              {t("online.view.player", {
                                slot: p.slot.toUpperCase(),
                              })}
                            </Txt>
                            <Txt size={24} weight="heavy">
                              {t("online.view.score", { score: p.score ?? "" })}
                            </Txt>
                            <Txt>
                              {t("online.view.accuracy", {
                                correct: p.correct ?? "",
                                wrong: p.wrong ?? "",
                              })}
                            </Txt>
                          </Card>
                        ))}
                        <Button
                          title={t("online.view.rematch")}
                          variant="orange"
                          disabled={busy || englishUnavailable}
                          onPress={() => void run(createMatch)}
                        />
                        <Button
                          title={t("online.view.review")}
                          variant="outline"
                          onPress={() => setReview(!review)}
                        />
                        {review &&
                          match.questions.map((q, index) => {
                            try {
                              const presented = localizedMatchQuestion(
                                match,
                                q,
                                language,
                              );
                              const revealed = localizedMatchReview(
                                match,
                                q,
                                index,
                                language,
                              );
                              return (
                                <Card key={q.id} style={{ gap: 8 }}>
                                  <Txt weight="heavy">
                                    {index + 1}. {presented.prompt}
                                  </Txt>
                                  <Txt>
                                    {t("online.view.yourAnswer")}{" "}
                                    {
                                      presented.options.find(
                                        (o) =>
                                          o.id ===
                                          match.answers[index]?.optionId,
                                      )?.text
                                    }
                                  </Txt>
                                  <Txt>
                                    {t("online.view.correctAnswer")}{" "}
                                    {
                                      presented.options.find(
                                        (o) =>
                                          o.id === revealed?.correctOptionId,
                                      )?.text
                                    }
                                  </Txt>
                                  <Txt>
                                    {displayExplanation(revealed?.explanation)}
                                  </Txt>
                                </Card>
                              );
                            } catch (error) {
                              if (!(error instanceof TranslationUnavailable))
                                throw error;
                              return (
                                <Card key={q.id}>
                                  <Txt>{t("language.unavailable")}</Txt>
                                </Card>
                              );
                            }
                          })}
                      </>
                    )}
                    {(terminal || match.finished) && (
                      <Button
                        title={t("online.view.back")}
                        variant="outline"
                        disabled={busy}
                        onPress={() =>
                          void run(async () => {
                            const data = await onlineRequest<OnlineSelf>(
                              "self",
                              {},
                              actor,
                            );
                            setSelf(data);
                            setMatch(null);
                            setShareLink("");
                            setReview(false);
                          })
                        }
                      />
                    )}
                    {match.slot === "a" && !terminal && (
                      <Button
                        title={t("online.view.cancel")}
                        variant="outline"
                        disabled={busy}
                        onPress={() => setCancel(true)}
                      />
                    )}
                    {!terminal && (
                      <Txt size={12}>{t("online.view.resume")}</Txt>
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}
        <Button
          title={t("online.view.demo")}
          variant="outline"
          disabled={busy}
          onPress={() => router.replace("/duel")}
        />
        <Button
          title={t("online.view.practice")}
          variant="outline"
          disabled={busy}
          onPress={() => router.replace("/")}
        />
      </View>
      <Dialog
        visible={cancel}
        title={t("online.view.cancel.title")}
        onClose={() => setCancel(false)}
      >
        <View style={{ gap: 14 }}>
          <Txt>{t("online.view.cancel.detail")}</Txt>
          <Button
            title={t("online.view.cancel.confirm")}
            onPress={() => {
              setCancel(false);
              void run(() => act("cancel"));
            }}
          />
          <Button
            title={t("online.view.cancel.back")}
            variant="outline"
            onPress={() => setCancel(false)}
          />
        </View>
      </Dialog>
      <FeedbackDialog
        feedback={
          !auth.session && feedback
            ? {
                ...feedback,
                title: presentAuthText(language, feedback.title),
                message: presentAuthText(language, feedback.message),
              }
            : feedback
              ? {
                  ...feedback,
                  title: presentSocialText(language, feedback.title),
                  message: presentSocialText(language, feedback.message),
                }
              : null
        }
        onClose={() => setFeedback(null)}
      />
    </Page>
  );
}
