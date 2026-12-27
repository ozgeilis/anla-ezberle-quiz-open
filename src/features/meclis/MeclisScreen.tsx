import { randomUUID } from "expo-crypto";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, usePreventRemove, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Platform, Share, View, useWindowDimensions } from "react-native";
import { Button, Dialog, Icon, Tap, Txt } from "../../components/ui";
import {
  isMeclisCode,
  cleanName,
  validName,
  type MeclisPlayer,
  type MeclisRoom,
  type MeclisSettings,
  type OwnQuiz,
} from "../../domain/meclis/model";
import { avatarCatalog } from "../../domain/profile/avatars";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import type { MeclisStageTone } from "../../theme/meclis";
import { useSound } from "../audio/SoundProvider";
import { useOnlineAuth } from "../online/OnlineProvider";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { errorCode, meclisRequest } from "./api";
import { meclisErrorText } from "./errors";
import { Heading, NameForm, Problem } from "./forms";
import { OwnQuizzes } from "./OwnQuizzes";
import {
  BigButton,
  Field,
  INK,
  OfflinePill,
  Panel,
  Pop,
  Shape,
  SOFT_INK,
  Stage,
  TopBar,
  useStageSize,
} from "./parts";
import { PhoneView } from "./PhoneView";
import { ScreenView } from "./ScreenView";
import {
  clearSeat,
  loadHostKey,
  loadName,
  loadSeat,
  newToken,
  saveName,
  saveSeat,
  type GuestName,
  type Seat,
  seatProof,
} from "./seat";
import { TeamPicker } from "./TeamPicker";
import { firstChoice, knownTheme, Setup, type SetupChoice } from "./Setup";
import { useMeclisRoom } from "./useMeclisRoom";
/** Guests may join in any browser, so the square always holds a web address. */
const SITE = "https://islami-quiz.vercel.app";
function address() {
  if (Platform.OS !== "web") return `${SITE}/meclis`;
  const { hostname, origin } = window.location;
  return `${/^(localhost|127\.0\.0\.1)$/.test(hostname) ? SITE : origin}/meclis`;
}
type Step =
  | { at: "entry" }
  | { at: "join"; code: string; room: MeclisRoom }
  | { at: "own" }
  | { at: "setup"; quiz: OwnQuiz | null; again?: Seat }
  | { at: "room"; seat: Seat; room: MeclisRoom | null };
export function MeclisScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { data } = useGameLibrary(),
    { displayName } = usePlayerIdentity(),
    { session } = useOnlineAuth();
  const { t } = useLanguage();
  // Tablets, televisions and computers start as the shared screen.
  const { width, height } = useWindowDimensions(),
    large = Math.min(width, height) >= 600;
  // A room full of guests should not all wear the same face.
  const [guestAvatar] = useState(
    () => avatarCatalog[Math.floor(Math.random() * avatarCatalog.length)]!.id,
  );
  const [step, setStep] = useState<Step>({ at: "entry" }),
    [choice, setChoice] = useState<SetupChoice>(() => ({
      ...firstChoice,
      sharedScreen: large,
    })),
    [who, setWho] = useState<GuestName | null>(null),
    [seat, setSeat] = useState<Seat | null>(null);
  useEffect(() => {
    let alive = true;
    void Promise.all([loadName(), loadSeat()]).then(([name, saved]) => {
      if (!alive) return;
      if (name) setWho((old) => old ?? name);
      setSeat(saved);
    });
    return () => {
      alive = false;
    };
  }, []);
  // An account name is only offered; a guest starts with an empty field.
  const name = who ?? {
    name: session ? cleanName(displayName).slice(0, 16).trim() : "",
    avatar: session ? data.profile.avatar : guestAvatar,
  };
  const enter = (next: Seat, room: MeclisRoom | null) => {
    void saveSeat(next);
    setSeat(next);
    setStep({ at: "room", seat: next, room });
  };
  const leave = () => {
    void clearSeat();
    setSeat(null);
    setStep({ at: "entry" });
  };
  const joinOwn = async (room: MeclisRoom, token: string, hostKey?: string) => {
    const player = { ...name, name: cleanName(name.name) };
    const joined = await meclisRequest("join", {
      code: room.code,
      token,
      hostKey,
      ...player,
    });
    void saveName(player);
    return joined;
  };
  const openRoom = async (settings: MeclisSettings, again?: Seat) => {
    try {
      if (again) {
        const room = await meclisRequest("restart", {
          ...seatProof(again),
          ...settings,
        });
        // Until now this device was only the screen; its owner plays along.
        if (!settings.sharedScreen && !again.token) {
          const token = await newToken();
          enter({ ...again, token }, await joinOwn(room, token, again.hostKey));
        } else enter(again, room);
        return null;
      }
      const hostKey = session ? undefined : await loadHostKey();
      let room = await meclisRequest("create", {
        requestId: randomUUID(),
        hostKey,
        ...settings,
      });
      const mine: Seat = {
        roomId: room.id,
        code: room.code,
        host: true,
        ...(hostKey && { hostKey }),
      };
      if (!settings.sharedScreen) {
        const token = await newToken();
        room = await joinOwn(room, token, hostKey);
        mine.token = token;
      }
      enter(mine, room);
      return null;
    } catch (e) {
      return meclisErrorText(t, errorCode(e));
    }
  };
  switch (step.at) {
    case "own":
      return (
        <OwnQuizzes
          onBack={() => setStep({ at: "entry" })}
          onPlay={(quiz) => setStep({ at: "setup", quiz })}
        />
      );
    case "setup":
      return (
        <Setup
          choice={choice}
          onChoice={setChoice}
          quiz={step.quiz}
          who={name}
          onWho={setWho}
          again={!!step.again}
          playing={!!step.again?.token}
          onBack={() =>
            step.again
              ? setStep({ at: "room", seat: step.again, room: null })
              : setStep(step.quiz ? { at: "own" } : { at: "entry" })
          }
          onOpen={(settings) => openRoom(settings, step.again)}
        />
      );
    case "join":
      return (
        <JoinForm
          code={step.code}
          room={step.room}
          who={name}
          onWho={setWho}
          onBack={() => setStep({ at: "entry" })}
          onEnter={enter}
        />
      );
    case "room":
      return (
        <Room
          key={step.seat.roomId}
          seat={step.seat}
          first={step.room}
          onLeave={leave}
          onAgain={(room) => {
            setChoice((old) => ({ ...old, theme: knownTheme(room.theme) }));
            setStep({ at: "setup", quiz: null, again: step.seat });
          }}
        />
      );
    default:
      return (
        <Entry
          linkCode={code}
          seat={seat}
          onResume={() => seat && setStep({ at: "room", seat, room: null })}
          onFound={(found, room) => setStep({ at: "join", code: found, room })}
          onScreen={(found, room) =>
            enter({ roomId: room.id, code: found, host: false }, room)
          }
          onSetup={() => setStep({ at: "setup", quiz: null })}
          onOwn={() => setStep({ at: "own" })}
        />
      );
  }
}
function Entry({
  linkCode,
  seat,
  onResume,
  onFound,
  onScreen,
  onSetup,
  onOwn,
}: {
  linkCode?: string;
  seat: Seat | null;
  onResume: () => void;
  onFound: (code: string, room: MeclisRoom) => void;
  onScreen: (code: string, room: MeclisRoom) => void;
  onSetup: () => void;
  onOwn: () => void;
}) {
  const { t } = useLanguage(),
    router = useRouter(),
    { session, ready } = useOnlineAuth(),
    { wide } = useStageSize();
  const [code, setCode] = useState(
      linkCode && isMeclisCode(linkCode) ? linkCode : "",
    ),
    [busy, setBusy] = useState(false),
    [problem, setProblem] = useState("");
  const find = async (value: string, then: typeof onFound) => {
    if (!isMeclisCode(value) || busy) return;
    setBusy(true);
    setProblem("");
    try {
      then(value, await meclisRequest("peek", { code: value }));
    } catch (e) {
      setProblem(meclisErrorText(t, errorCode(e)));
      setBusy(false);
    }
  };
  // A scanned square leads straight to the name, once.
  const opened = useRef(false);
  const openLink = useRef(find);
  useEffect(() => {
    openLink.current = find;
  });
  useEffect(() => {
    if (opened.current || !linkCode || !isMeclisCode(linkCode)) return;
    opened.current = true;
    const timer = setTimeout(() => void openLink.current(linkCode, onFound), 0);
    return () => clearTimeout(timer);
  }, [linkCode, onFound]);
  const writeOwn = () => {
    if (session) onOwn();
    else router.push({ pathname: "/online", params: { returnTo: "meclis" } });
  };
  return (
    <Stage
      tone="entry"
      header={
        <TopBar
          backLabel={t("dialog.back")}
          onBack={() =>
            router.canGoBack() ? router.back() : router.replace("/")
          }
        />
      }
    >
      <View style={{ alignItems: "center", gap: 10 }}>
        <Pop>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {(["star", "crescent", "arch", "lantern"] as const).map(
              (shape, i) => (
                <View
                  key={shape}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    transform: [{ rotate: i % 2 ? "6deg" : "-6deg" }],
                    backgroundColor: [
                      "#E0187A",
                      "#1565F9",
                      "#FFB81A",
                      "#07874E",
                    ][i],
                    borderWidth: 3,
                    borderColor: "#FFFFFF",
                  }}
                >
                  <Shape
                    name={shape}
                    size={30}
                    color={i === 2 ? "#3A2300" : "#FFFFFF"}
                  />
                </View>
              ),
            )}
          </View>
        </Pop>
        <Txt
          accessibilityRole="header"
          size={36}
          face="display"
          weight="heavy"
          color={INK}
          style={{ textAlign: "center" }}
        >
          {t("meclis.title")}
        </Txt>
        <Txt
          size={16}
          weight="semibold"
          color={SOFT_INK}
          style={{ textAlign: "center" }}
        >
          {t("meclis.tagline")}
        </Txt>
      </View>
      {seat && (
        <BigButton
          look="white"
          icon="corner-up-left"
          title={t("meclis.resume")}
          onPress={onResume}
        />
      )}
      <Panel style={{ width: "100%", maxWidth: 620, alignSelf: "center" }}>
        <Field
          label={t("meclis.code")}
          placeholder={t("meclis.code")}
          value={code}
          keyboardType="number-pad"
          inputMode="numeric"
          maxLength={6}
          autoComplete="off"
          onChangeText={(text) => {
            setProblem("");
            setCode(text.replace(/\D/g, ""));
          }}
          onSubmitEditing={() => void find(code, onFound)}
          style={{
            textAlign: "center",
            fontSize: 30,
            letterSpacing: code ? 8 : 0,
            minHeight: 68,
          }}
        />
        <Problem text={problem} />
        <BigButton
          title={t("meclis.join")}
          icon="log-in"
          disabled={!isMeclisCode(code) || busy}
          onPress={() => void find(code, onFound)}
        />
        <Txt
          size={14}
          weight="semibold"
          color={SOFT_INK}
          style={{ textAlign: "center" }}
        >
          {t("meclis.guest")}
        </Txt>
        {wide && isMeclisCode(code) && (
          <BigButton
            compact
            look="glass"
            icon="monitor"
            title={t("meclis.screen.open")}
            disabled={busy}
            onPress={() => void find(code, onScreen)}
          />
        )}
      </Panel>
      <View
        style={{
          flexDirection: "row",
          gap: 12,
          width: "100%",
          maxWidth: 620,
          alignSelf: "center",
        }}
      >
        <HostCard
          icon="cast"
          title={t("meclis.create")}
          detail={t("meclis.create.detail")}
          colors={["#C2570A", "#D6246E"]}
          disabled={!ready}
          onPress={onSetup}
        />
        <HostCard
          icon="edit-3"
          title={t("meclis.own")}
          detail={t("meclis.own.detail")}
          colors={["#04743F", "#0A8A8A"]}
          disabled={!ready}
          onPress={writeOwn}
        />
      </View>
      {ready && !session && (
        <Txt
          size={14}
          weight="semibold"
          color={SOFT_INK}
          style={{ textAlign: "center" }}
        >
          {t("meclis.signIn")}
        </Txt>
      )}
    </Stage>
  );
}
function HostCard({
  icon,
  title,
  detail,
  colors,
  disabled,
  onPress,
}: {
  icon: "cast" | "edit-3";
  title: string;
  detail: string;
  colors: readonly [string, string];
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Tap
      fill
      label={`${title}. ${detail}`}
      disabled={disabled}
      onPress={onPress}
      style={{ borderRadius: 26, overflow: "hidden" }}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flex: 1,
          minHeight: 150,
          padding: 16,
          gap: 8,
          justifyContent: "flex-end",
        }}
      >
        <Icon name={icon} size={36} color={INK} />
        <Txt size={19} face="display" weight="bold" color={INK}>
          {title}
        </Txt>
        <Txt size={14} weight="semibold" color={INK}>
          {detail}
        </Txt>
      </LinearGradient>
    </Tap>
  );
}
function JoinForm({
  code,
  room,
  who,
  onWho,
  onBack,
  onEnter,
}: {
  code: string;
  room: MeclisRoom;
  who: GuestName;
  onWho: (who: GuestName) => void;
  onBack: () => void;
  onEnter: (seat: Seat, room: MeclisRoom) => void;
}) {
  const { t } = useLanguage();
  const [team, setTeam] = useState<number | null>(null),
    [busy, setBusy] = useState(false),
    [problem, setProblem] = useState("");
  // The same secret for every retry: a lost reply must not leave a double.
  const token = useRef<string | null>(null);
  const join = async () => {
    const player = { ...who, name: cleanName(who.name) };
    if (!validName(player.name))
      return setProblem(t("meclis.error.NAME_REJECTED"));
    if (busy) return;
    setBusy(true);
    setProblem("");
    try {
      token.current ??= await newToken();
      const entered = await meclisRequest("join", {
        code,
        token: token.current,
        ...player,
        ...(team === null ? {} : { team }),
      });
      void saveName(player);
      onEnter(
        {
          roomId: entered.id,
          code,
          token: token.current,
          host: entered.host,
        },
        entered,
      );
    } catch (e) {
      setProblem(meclisErrorText(t, errorCode(e)));
      setBusy(false);
    }
  };
  return (
    <Stage
      tone="lobby"
      header={
        <TopBar
          title={room.title}
          onBack={onBack}
          backLabel={t("dialog.back")}
        />
      }
      footer={
        <>
          <Problem text={problem} />
          <BigButton
            title={t("meclis.enter")}
            icon="arrow-right"
            disabled={busy}
            onPress={() => void join()}
          />
        </>
      }
    >
      <NameForm value={who} onChange={onWho} />
      {!!room.teams.length && (
        <View style={{ gap: 10 }}>
          <Heading>{t("meclis.team.pick")}</Heading>
          <TeamPicker
            names={room.teams.map((x) => x.name)}
            team={team}
            onPick={setTeam}
          />
        </View>
      )}
    </Stage>
  );
}
/** The stage changes colour with the moment, and with my own result. */
function stageTone(
  room: MeclisRoom,
  phone: boolean,
  choice: number | null,
): MeclisStageTone {
  if (phone && room.phase === "reveal")
    return room.me?.choice === room.question?.c ? "right" : "wrong";
  if (phone && room.phase === "answer" && choice !== null) return "waiting";
  return room.phase === "closed" ? "entry" : room.phase;
}
function Room({
  seat,
  first,
  onLeave,
  onAgain,
}: {
  seat: Seat;
  first: MeclisRoom | null;
  onLeave: () => void;
  onAgain: (room: MeclisRoom) => void;
}) {
  const { t } = useLanguage(),
    { play, setTicking } = useSound();
  const live = useMeclisRoom(seat, first);
  const { room, now, error, choice, run } = live;
  const [asking, setAsking] = useState(false),
    [removing, setRemoving] = useState<MeclisPlayer | null>(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const { wide } = useStageSize();
  const { roomId, token } = seat,
    proof = seatProof(seat);
  const me = room?.me ?? null,
    phone = !!me;
  const over = !!error || room?.phase === "closed";
  const release = usePreventRemove(!!room && !over, () => setAsking(true));
  useEffect(() => {
    // Neither the television nor a waiting phone may fall asleep mid-game.
    const tag = "bilgi-meclisi";
    activateKeepAwakeAsync(tag).catch(() => undefined);
    return () => {
      deactivateKeepAwake(tag).catch(() => undefined);
    };
  }, []);
  const phase = room?.phase,
    position = room?.position ?? 0;
  const thinking =
    phase === "answer" && (!phone || (!room?.sharedScreen && choice === null));
  useEffect(() => {
    setTicking(thinking);
    return () => setTicking(false);
  }, [thinking, setTicking]);
  const right = me
    ? me.choice !== null && me.choice === room?.question?.c
    : null;
  useEffect(() => {
    if (phase === "reveal" && right !== null)
      play(right ? "correct" : "wrong", `meclis:${roomId}:${position}`);
    if (phase === "completed") play("completed", `meclis:${roomId}:end`);
  }, [phase, position, right, play, roomId]);
  if (over || !room)
    return (
      <Stage tone="entry" center>
        <Panel style={{ alignItems: "center", paddingVertical: 34, gap: 18 }}>
          <Icon name={over ? "moon" : "loader"} size={56} color="#FFE27A" />
          <Txt
            size={22}
            face="display"
            weight="bold"
            color={INK}
            style={{ textAlign: "center" }}
          >
            {error
              ? meclisErrorText(t, error)
              : t(over ? "meclis.closed" : "meclis.offline")}
          </Txt>
          <BigButton title={t("meclis.home")} icon="home" onPress={onLeave} />
        </Panel>
      </Stage>
    );
  const act = async (request: () => Promise<MeclisRoom>) => {
    if (busy) return;
    setBusy(true);
    const failed = await run(request);
    setBusy(false);
    setNotice(failed ? meclisErrorText(t, failed) : "");
  };
  const link = `${address()}?code=${room.code}`,
    site = address().replace("https://", "");
  const share = () =>
    Share.share({
      message: t("meclis.share.text", { code: room.code, link }),
    }).catch(() => undefined);
  const pickTeam = (team: number) =>
    void act(() => meclisRequest("team", { ...proof, team }));
  const next = () =>
    act(() => meclisRequest("next", { ...proof, phase: room.phase, position }));
  const quit = async () => {
    setAsking(false);
    // Leaving is a courtesy to the others; it never holds this phone back.
    if (room.host || token)
      await meclisRequest(room.host ? "close" : "leave", proof).catch(
        () => undefined,
      );
    release();
    onLeave();
  };
  const report = async () => {
    const failed = await run(() => meclisRequest("report", proof));
    setNotice(failed ? meclisErrorText(t, failed) : t("meclis.report.done"));
  };
  const controls = room.host ? (
    <HostControls
      room={room}
      busy={busy}
      onShare={() => void share()}
      onStart={() => void act(() => meclisRequest("start", proof))}
      onNext={() => void next()}
      onAgain={() => onAgain(room)}
      onClose={() => setAsking(true)}
    />
  ) : room.phase === "completed" ? (
    <>
      <Txt
        size={15}
        weight="semibold"
        color={INK}
        style={{ textAlign: "center" }}
      >
        {t("meclis.again.wait")}
      </Txt>
      <BigButton
        look="white"
        icon="log-out"
        title={t("meclis.leave")}
        onPress={() => void quit()}
      />
      {room.custom && phone && (
        <BigButton
          look="glass"
          compact
          icon="flag"
          title={t("meclis.report")}
          onPress={() => void report()}
        />
      )}
    </>
  ) : null;
  return (
    <>
      <Stage
        tone={stageTone(room, phone, choice)}
        center={
          (wide && !["lobby", "completed"].includes(room.phase)) ||
          room.phase === "ready" ||
          (phone && ["answer", "reveal"].includes(room.phase))
        }
        header={
          <TopBar
            title={room.title}
            backLabel={t("meclis.leave")}
            onBack={() => setAsking(true)}
          />
        }
        footer={
          (controls || notice) && (
            <>
              <Problem text={notice} />
              {controls}
            </>
          )
        }
      >
        {phone && !(room.host && room.phase === "lobby") ? (
          <PhoneView
            room={room}
            now={now}
            choice={choice}
            onChoose={(index) => void live.answer(index)}
            onTeam={pickTeam}
          />
        ) : (
          <ScreenView
            room={room}
            now={now}
            link={link}
            site={site}
            onTeam={me ? pickTeam : undefined}
            onRemove={
              room.host
                ? (player) => player.id !== me?.id && setRemoving(player)
                : undefined
            }
          />
        )}
      </Stage>
      <OfflinePill show={live.offline} />
      <Dialog
        visible={asking}
        title={t(room.host ? "meclis.close.title" : "meclis.leave.title")}
        onClose={() => setAsking(false)}
      >
        <Txt>
          {t(room.host ? "meclis.close.detail" : "meclis.leave.detail")}
        </Txt>
        <Button title={t("meclis.stay")} onPress={() => setAsking(false)} />
        <Button
          title={t(room.host ? "meclis.close" : "meclis.leave")}
          variant="outline"
          onPress={quit}
        />
      </Dialog>
      <Dialog
        visible={!!removing}
        title={t("meclis.remove.title")}
        onClose={() => setRemoving(null)}
      >
        <Txt weight="bold">{removing?.name}</Txt>
        <Button
          title={t("meclis.remove.confirm")}
          variant="danger"
          onPress={async () => {
            const player = removing!;
            setRemoving(null);
            await act(() =>
              meclisRequest("remove", { ...proof, playerId: player.id }),
            );
          }}
        />
        <Button
          title={t("meclis.stay")}
          variant="outline"
          onPress={() => setRemoving(null)}
        />
      </Dialog>
    </>
  );
}
function HostControls({
  room,
  busy,
  onShare,
  onStart,
  onNext,
  onAgain,
  onClose,
}: {
  room: MeclisRoom;
  busy: boolean;
  onShare: () => void;
  onStart: () => void;
  onNext: () => void;
  onAgain: () => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  if (room.phase === "lobby")
    return (
      <View style={{ flexDirection: "row", gap: 10 }}>
        <BigButton
          fill
          look="white"
          icon="share-2"
          title={t("meclis.share")}
          onPress={onShare}
        />
        <BigButton
          fill
          icon="play"
          title={t("meclis.start")}
          disabled={busy || !room.playerCount}
          onPress={onStart}
        />
      </View>
    );
  if (room.phase === "answer")
    return (
      <BigButton
        compact
        look="glass"
        icon="skip-forward"
        title={t("meclis.skip")}
        disabled={busy}
        onPress={onNext}
      />
    );
  if (room.phase === "reveal" || room.phase === "board")
    return (
      <BigButton
        compact={room.autoNext}
        look={room.autoNext ? "glass" : "sun"}
        icon="arrow-right"
        title={t("meclis.next")}
        disabled={busy}
        onPress={onNext}
      />
    );
  if (room.phase === "completed")
    return (
      <View style={{ flexDirection: "row", gap: 10 }}>
        <BigButton
          fill
          look="white"
          icon="x"
          title={t("meclis.close")}
          onPress={onClose}
        />
        <BigButton
          fill
          icon="repeat"
          title={t("meclis.again")}
          disabled={busy}
          onPress={onAgain}
        />
      </View>
    );
  return null;
}
