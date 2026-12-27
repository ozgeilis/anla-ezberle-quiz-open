import { Arrive } from "../../components/game/Arrive";
import React, { useState } from "react";
import { View } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import {
  meclisText,
  type MeclisPlayer,
  type MeclisRoom,
} from "../../domain/meclis/model";
import { useLanguage } from "../../localization/LanguageProvider";
import { meclisAnswers } from "../../theme/meclis";
import {
  AnswerTile,
  CodeText,
  Face,
  GLASS,
  INK,
  Panel,
  PlayerRow,
  Pop,
  QrCode,
  Shape,
  SOFT_INK,
  TeamScores,
  TimerRing,
  useStageSize,
} from "./parts";
import { Podium } from "./Podium";
import { TeamPicker } from "./TeamPicker";
/** The question as everyone in the room reads it. */
export function QuestionCard({ room }: { room: MeclisRoom }) {
  const { language } = useLanguage(),
    { k } = useStageSize();
  if (!room.question) return null;
  const { q } = meclisText(room.question.t, language);
  return (
    <Pop key={room.position}>
      <View
        style={{
          borderRadius: 26 * k,
          paddingVertical: 22 * k,
          paddingHorizontal: 20 * k,
          backgroundColor: "#FFFFFF",
        }}
      >
        <Txt
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          size={Math.round((q.length > 90 ? 20 : 23) * k)}
          face="display"
          weight="bold"
          color="#24104F"
          maxFontSizeMultiplier={1.3}
          style={{ textAlign: "center" }}
        >
          {q}
        </Txt>
      </View>
    </Pop>
  );
}
export function QuestionNumber({ room }: { room: MeclisRoom }) {
  const { t } = useLanguage(),
    { k } = useStageSize();
  return (
    <View
      style={{
        alignSelf: "center",
        paddingHorizontal: 16 * k,
        paddingVertical: 7 * k,
        borderRadius: 999,
        backgroundColor: GLASS,
      }}
    >
      <Txt size={Math.round(15 * k)} weight="heavy" color={INK} tabular>
        {t("meclis.question", { number: room.position, total: room.count })}
      </Txt>
    </View>
  );
}
export function ReadyView({ room, left }: { room: MeclisRoom; left: number }) {
  const { t } = useLanguage(),
    { k } = useStageSize();
  return (
    <View style={{ gap: 22 * k, alignItems: "stretch" }}>
      <QuestionNumber room={room} />
      <QuestionCard room={room} />
      <View style={{ alignItems: "center", gap: 6 }}>
        <Txt
          size={Math.round(24 * k)}
          face="display"
          weight="bold"
          color={INK}
          style={{ textAlign: "center" }}
        >
          {t("meclis.getReady")}
        </Txt>
        <Pop key={Math.ceil(left)}>
          <Txt
            size={Math.round(72 * k)}
            face="display"
            weight="heavy"
            color="#FFE27A"
            maxFontSizeMultiplier={1}
            tabular
          >
            {Math.max(1, Math.ceil(left))}
          </Txt>
        </Pop>
      </View>
    </View>
  );
}
const Still = ({ style, children }: React.ComponentProps<typeof Arrive>) => (
  <View style={style}>{children}</View>
);
/** Four choices in two columns when there is room for them. */
export function Choices({
  room,
  choice,
  onChoose,
}: {
  room: MeclisRoom;
  choice?: number | null;
  onChoose?: (index: number) => void;
}) {
  const { language } = useLanguage(),
    { wide, k } = useStageSize();
  const options = meclisText(room.question?.t ?? {}, language).o ?? [];
  const right = room.question?.c;
  const revealed = room.phase === "reveal";
  // The answers come in with the question and stay put for the result.
  const Slot = revealed ? Still : Arrive;
  return (
    <View
      testID="meclis-choices"
      style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 * k }}
    >
      {options.map((text, i) => (
        <Slot
          key={i}
          order={i}
          style={{ flexGrow: 1, flexBasis: wide ? "47%" : "100%" }}
        >
          <AnswerTile
            index={i}
            text={text}
            picked={choice === i}
            dim={
              revealed
                ? i !== right
                : choice !== null && choice !== undefined && choice !== i
            }
            verdict={revealed && i === right ? "right" : undefined}
            onPress={onChoose ? () => onChoose(i) : undefined}
            disabled={choice !== null && choice !== undefined}
          />
        </Slot>
      ))}
    </View>
  );
}
export function AnswerView({ room, left }: { room: MeclisRoom; left: number }) {
  const { t } = useLanguage(),
    { k } = useStageSize();
  return (
    <View style={{ gap: 18 * k }}>
      <QuestionNumber room={room} />
      <QuestionCard room={room} />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <TimerRing left={left} total={room.seconds} size={92 * k} />
        <View
          testID="meclis-answered"
          style={{
            alignItems: "center",
            minWidth: 92 * k,
            paddingVertical: 8 * k,
            paddingHorizontal: 16 * k,
            borderRadius: 24 * k,
            backgroundColor: GLASS,
          }}
        >
          <Txt
            size={Math.round(30 * k)}
            weight="heavy"
            face="display"
            color={INK}
            tabular
          >
            {`${room.answered}/${room.playerCount}`}
          </Txt>
          <Txt size={Math.round(14 * k)} weight="bold" color={SOFT_INK}>
            {t("meclis.answered")}
          </Txt>
        </View>
      </View>
      <Choices room={room} />
    </View>
  );
}
function Spread({ room }: { room: MeclisRoom }) {
  const { k } = useStageSize();
  const counts = room.choices ?? [];
  const most = Math.max(1, ...counts);
  const options = Object.values(room.question?.t ?? {})[0]?.o?.length ?? 4;
  return (
    <View
      testID="meclis-spread"
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 14 * k,
        height: 170 * k,
      }}
    >
      {meclisAnswers.slice(0, options).map((look, i) => (
        <View
          key={look.shape}
          style={{ alignItems: "center", gap: 6 * k, width: 62 * k }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            {room.question?.c === i && (
              <Icon name="check" size={20 * k} color={INK} />
            )}
            <Txt size={Math.round(20 * k)} weight="heavy" color={INK} tabular>
              {counts[i] ?? 0}
            </Txt>
          </View>
          <Pop delay={i * 80}>
            <View
              style={{
                width: 62 * k,
                height: (34 + 84 * ((counts[i] ?? 0) / most)) * k,
                borderRadius: 16 * k,
                alignItems: "center",
                justifyContent: "flex-end",
                paddingBottom: 6 * k,
                backgroundColor: look.fill,
                borderWidth: room.question?.c === i ? 3 : 0,
                borderColor: "#FFFFFF",
              }}
            >
              <Shape name={look.shape} size={22 * k} color={look.ink} />
            </View>
          </Pop>
        </View>
      ))}
    </View>
  );
}
export function Explanation({ room }: { room: MeclisRoom }) {
  const { language } = useLanguage(),
    { k } = useStageSize();
  const { e } = meclisText(room.question?.t ?? {}, language);
  if (!e) return null;
  return (
    <Panel style={{ flexDirection: "row", alignItems: "center" }}>
      <Icon name="book-open" size={22 * k} color="#FFE27A" />
      <Txt
        size={Math.round(16 * k)}
        weight="semibold"
        color={INK}
        style={{ flex: 1 }}
      >
        {e}
      </Txt>
    </Panel>
  );
}
export function RevealView({ room }: { room: MeclisRoom }) {
  const { k, wide } = useStageSize();
  return (
    <View style={{ gap: 18 * k }}>
      <QuestionNumber room={room} />
      <QuestionCard room={room} />
      <View
        style={{
          flexDirection: wide ? "row" : "column",
          alignItems: wide ? "center" : "stretch",
          gap: 24 * k,
        }}
      >
        <Spread room={room} />
        <View style={{ flex: wide ? 1 : undefined }}>
          <Choices room={room} />
        </View>
      </View>
      <Explanation room={room} />
    </View>
  );
}
export function BoardView({ room }: { room: MeclisRoom }) {
  const { t } = useLanguage(),
    { k, wide } = useStageSize();
  return (
    <View style={{ gap: 18 * k }}>
      <Txt
        accessibilityRole="header"
        size={Math.round(30 * k)}
        face="display"
        weight="bold"
        color={INK}
        style={{ textAlign: "center" }}
      >
        {t("meclis.board")}
      </Txt>
      <View
        style={{
          flexDirection: wide && room.teams.length ? "row" : "column",
          gap: 18 * k,
        }}
      >
        {!!room.teams.length && (
          <View style={{ flex: wide ? 1 : undefined }}>
            <TeamScores teams={room.teams} />
          </View>
        )}
        <View
          testID="meclis-board"
          style={{ flex: wide ? 1.4 : undefined, gap: 10 * k }}
        >
          {room.players.map((player, i) => (
            <PlayerRow
              key={player.id}
              player={player}
              me={player.id === room.me?.id}
              delay={(room.players.length - i) * 110}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
/** The waiting room: a code big enough to read from the sofa. */
export function LobbyView({
  room,
  link,
  site,
  onRemove,
  onTeam,
}: {
  room: MeclisRoom;
  link: string;
  site: string;
  onRemove?: (player: MeclisPlayer) => void;
  /** Only when the host plays too. */
  onTeam?: (team: number) => void;
}) {
  const { t } = useLanguage(),
    { wide, k } = useStageSize();
  const [seen] = useState(() => new Set<string>());
  return (
    <View
      style={{
        flexDirection: wide ? "row" : "column",
        gap: 24 * k,
        alignItems: wide ? "flex-start" : "stretch",
      }}
    >
      <Panel
        style={{
          alignItems: "center",
          gap: 14 * k,
          padding: 20 * k,
          ...(wide ? { flex: 1 } : {}),
        }}
      >
        <Txt size={Math.round(16 * k)} weight="bold" color={SOFT_INK}>
          {t("meclis.code")}
        </Txt>
        <CodeText code={room.code} size={wide ? 58 * k : 56} />
        <QrCode value={link} size={wide ? 210 * k : 184} />
        <Txt
          size={Math.round(14 * k)}
          weight="semibold"
          color={INK}
          style={{ textAlign: "center" }}
        >
          {t("meclis.lobby.how", { site })}
        </Txt>
      </Panel>
      <View style={{ gap: 14 * k, ...(wide ? { flex: 1.3 } : {}) }}>
        <Txt
          size={Math.round(22 * k)}
          face="display"
          weight="bold"
          color={INK}
          accessibilityLiveRegion="polite"
          style={{ textAlign: "center" }}
        >
          {room.playerCount
            ? t("meclis.players", { count: room.playerCount })
            : t("meclis.lobby.empty")}
        </Txt>
        {onTeam && !!room.teams.length && (
          <TeamPicker
            names={room.teams.map((team) => team.name)}
            team={room.me?.team ?? null}
            onPick={onTeam}
          />
        )}
        <View
          testID="meclis-lobby-players"
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 12 * k,
          }}
        >
          {room.players.map((player) => {
            // Only newcomers bounce in, not the whole room at every change.
            const fresh = !seen.has(player.id);
            seen.add(player.id);
            const bubble = (
              <View style={{ alignItems: "center", gap: 4, width: 84 * k }}>
                <Face avatar={player.avatar} size={58 * k} team={player.team} />
                <Txt
                  size={Math.round(14 * k)}
                  weight="heavy"
                  color={INK}
                  numberOfLines={1}
                >
                  {player.name}
                </Txt>
              </View>
            );
            return (
              <Pop key={player.id} delay={fresh ? 40 : 0}>
                {onRemove ? (
                  <Tap
                    label={t("meclis.remove", { name: player.name })}
                    onPress={() => onRemove(player)}
                  >
                    {bubble}
                  </Tap>
                ) : (
                  bubble
                )}
              </Pop>
            );
          })}
        </View>
      </View>
    </View>
  );
}
/** What the television shows, and the host's own phone when it is the screen. */
export function ScreenView({
  room,
  now,
  link,
  site,
  onRemove,
  onTeam,
}: {
  room: MeclisRoom;
  now: number;
  link: string;
  site: string;
  onRemove?: (player: MeclisPlayer) => void;
  /** Only when the host plays too. */
  onTeam?: (team: number) => void;
}) {
  const until = (time: string | null) =>
    time ? Math.max(0, (Date.parse(time) - now) / 1000) : 0;
  switch (room.phase) {
    case "lobby":
      return <LobbyView {...{ room, link, site, onRemove, onTeam }} />;
    case "ready":
      return <ReadyView room={room} left={until(room.phaseEnds)} />;
    case "answer":
      return <AnswerView room={room} left={until(room.deadline)} />;
    case "reveal":
      return <RevealView room={room} />;
    case "board":
      return <BoardView room={room} />;
    default:
      return <Podium room={room} />;
  }
}
