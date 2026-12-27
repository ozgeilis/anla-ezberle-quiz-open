import React from "react";
import { View } from "react-native";
import { Icon, Txt } from "../../components/ui";
import { meclisText, type MeclisRoom } from "../../domain/meclis/model";
import { useLanguage } from "../../localization/LanguageProvider";
import {
  AnswerTile,
  Face,
  GLASS,
  INK,
  Panel,
  Pop,
  SOFT_INK,
  TeamBadge,
  TimerRing,
  useStageSize,
} from "./parts";
import {
  BoardView,
  Choices,
  Explanation,
  QuestionCard,
  QuestionNumber,
  ReadyView,
} from "./ScreenView";
import { Podium } from "./Podium";
import { TeamPicker } from "./TeamPicker";
function Lobby({
  room,
  onTeam,
}: {
  room: MeclisRoom;
  onTeam: (team: number) => void;
}) {
  const { t } = useLanguage();
  const me = room.me!;
  return (
    <View style={{ gap: 20, alignItems: "stretch" }}>
      <Pop style={{ alignItems: "center", gap: 10 }}>
        <Face avatar={me.avatar} size={128} team={me.team} />
        <Txt size={28} face="display" weight="heavy" color={INK}>
          {me.name}
        </Txt>
        {me.team !== null && !!room.teams[me.team] && (
          <TeamBadge team={me.team} name={room.teams[me.team]!.name} />
        )}
      </Pop>
      <Panel style={{ alignItems: "center" }}>
        <Txt size={24} face="display" weight="bold" color={INK}>
          {t("meclis.lobby.in")}
        </Txt>
        <Txt
          size={16}
          weight="semibold"
          color={SOFT_INK}
          style={{ textAlign: "center" }}
        >
          {t("meclis.lobby.host")}
        </Txt>
        <Txt size={18} weight="heavy" color="#FFE27A">
          {t("meclis.players", { count: room.playerCount })}
        </Txt>
      </Panel>
      {!!room.teams.length && (
        <View style={{ gap: 10 }}>
          <Txt
            size={17}
            weight="heavy"
            color={INK}
            style={{ textAlign: "center" }}
          >
            {t("meclis.team.pick")}
          </Txt>
          <TeamPicker
            names={room.teams.map((team) => team.name)}
            team={me.team}
            onPick={onTeam}
          />
        </View>
      )}
    </View>
  );
}
/** Right or wrong, how many points, and where that leaves me. */
function Verdict({ room }: { room: MeclisRoom }) {
  const { t, language } = useLanguage();
  const me = room.me!,
    right = me.choice !== null && me.choice === room.question?.c;
  const correct = room.question?.c ?? 0;
  const answer = meclisText(room.question?.t ?? {}, language).o?.[correct];
  return (
    <View testID="meclis-verdict" style={{ gap: 18 }}>
      <Pop style={{ alignItems: "center", gap: 10 }}>
        <View
          style={{
            width: 116,
            height: 116,
            borderRadius: 58,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFFFFF",
          }}
        >
          <Icon
            name={right ? "check" : me.choice === null ? "clock" : "x"}
            size={70}
            color={right ? "#04743F" : "#A3123F"}
          />
        </View>
        <Txt
          size={34}
          face="display"
          weight="heavy"
          color={INK}
          accessibilityLiveRegion="assertive"
          style={{ textAlign: "center" }}
        >
          {t(
            right
              ? "meclis.right"
              : me.choice === null
                ? "meclis.missed"
                : "meclis.wrong",
          )}
        </Txt>
        {right && (
          <Txt size={40} face="display" weight="heavy" color="#FFE27A" tabular>
            {t("meclis.points", { points: me.lastPoints })}
          </Txt>
        )}
        {right && me.lastBonus > 0 && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 999,
              backgroundColor: "#FFC928",
            }}
          >
            <Icon name="zap" size={18} color="#3A2300" />
            <Txt size={16} weight="heavy" color="#3A2300">
              {t("meclis.streak", { count: me.streak, bonus: me.lastBonus })}
            </Txt>
          </View>
        )}
      </Pop>
      {!right && !!answer && (
        <View style={{ gap: 8 }}>
          <Txt
            size={15}
            weight="heavy"
            color={INK}
            style={{ textAlign: "center" }}
          >
            {t("meclis.correctAnswer")}
          </Txt>
          <AnswerTile index={correct} text={answer} verdict="right" />
        </View>
      )}
      <Explanation room={room} />
      <Panel style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Txt size={18} weight="heavy" color={INK}>
          {t("meclis.rank", { rank: me.rank })}
        </Txt>
        <Txt size={18} weight="heavy" color="#FFE27A" tabular>
          {t("meclis.total", { score: me.score })}
        </Txt>
      </Panel>
    </View>
  );
}
/**
 * A player's phone in every phase of the game. It always carries the question
 * and its answers in words, also beside a shared screen: a guest may sit too
 * far away, or in another house.
 */
export function PhoneView({
  room,
  now,
  choice,
  onChoose,
  onTeam,
}: {
  room: MeclisRoom;
  now: number;
  choice: number | null;
  onChoose: (index: number) => void;
  onTeam: (team: number) => void;
}) {
  const { t } = useLanguage(),
    { k } = useStageSize();
  const until = (time: string | null) =>
    time ? Math.max(0, (Date.parse(time) - now) / 1000) : 0;
  switch (room.phase) {
    case "lobby":
      return <Lobby room={room} onTeam={onTeam} />;
    case "ready":
      return <ReadyView room={room} left={until(room.phaseEnds)} />;
    case "answer":
      return (
        <View style={{ gap: 16 * k }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <QuestionNumber room={room} />
            <TimerRing
              left={until(room.deadline)}
              total={room.seconds}
              size={72 * k}
            />
          </View>
          <QuestionCard room={room} />
          <Choices room={room} choice={choice} onChoose={onChoose} />
          {choice !== null && (
            <View
              accessibilityLiveRegion="polite"
              style={{
                alignSelf: "center",
                paddingHorizontal: 18,
                paddingVertical: 10,
                borderRadius: 999,
                backgroundColor: GLASS,
              }}
            >
              <Txt size={16} weight="heavy" color={INK}>
                {t("meclis.sent")}
              </Txt>
            </View>
          )}
        </View>
      );
    case "reveal":
      return <Verdict room={room} />;
    case "board":
      return <BoardView room={room} />;
    default:
      return <Podium room={room} />;
  }
}
