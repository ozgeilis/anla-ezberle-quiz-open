import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View } from "react-native";
import { Celebration } from "../../components/game/Celebration";
import { Icon, Txt } from "../../components/ui";
import type { MeclisRoom } from "../../domain/meclis/model";
import { useLanguage } from "../../localization/LanguageProvider";
import { meclisMedals } from "../../theme/meclis";
import {
  Face,
  INK,
  leadingTeam,
  PlayerRow,
  Pop,
  TeamScores,
  useStageSize,
} from "./parts";
const STEPS = [150, 112, 84];
/** Third, second, then first: the room finds out the winner last. */
const DELAYS = [1500, 800, 200];
export function Podium({ room }: { room: MeclisRoom }) {
  const { t } = useLanguage(),
    { k, wide } = useStageSize();
  const top = room.players.slice(0, 3);
  // Second on the left, first in the middle, third on the right.
  const order = [1, 0, 2].filter((i) => top[i]);
  const winners = room.players.filter((p) => p.rank === 1 && p.score > 0);
  const team = room.teams.length ? leadingTeam(room) : null;
  return (
    <View testID="meclis-podium" style={{ gap: 20 * k }}>
      <Celebration enabled />
      <Txt
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        size={Math.round(30 * k)}
        face="display"
        weight="bold"
        color={INK}
        style={{ textAlign: "center" }}
      >
        {room.teams.length
          ? team
            ? t("meclis.team.winner", { name: team.name })
            : t("meclis.team.tie")
          : winners.length === 1
            ? t("meclis.winner", { name: winners[0]!.name })
            : t("meclis.podium")}
      </Txt>
      <View
        style={{
          flexDirection: wide ? "row" : "column",
          alignItems: wide ? "center" : "stretch",
          justifyContent: "center",
          gap: 20 * k,
        }}
      >
        {!!room.teams.length && (
          <View style={{ flex: wide ? 1 : undefined }}>
            <TeamScores teams={room.teams} />
          </View>
        )}
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 10 * k,
            ...(wide ? { flex: 1.3 } : {}),
          }}
        >
          {order.map((i) => {
            const player = top[i]!;
            // Equal points share a step, so the medal follows the rank.
            const place = Math.min(3, player.rank);
            return (
              <Pop
                key={player.id}
                delay={DELAYS[i]}
                style={{ flex: 1, maxWidth: 150 * k, alignItems: "stretch" }}
              >
                <View style={{ alignItems: "center", gap: 6 * k }}>
                  <Face
                    avatar={player.avatar}
                    size={(place === 1 ? 78 : 62) * k}
                    team={player.team}
                  />
                  <Txt
                    size={Math.round(16 * k)}
                    weight="heavy"
                    color={INK}
                    numberOfLines={1}
                  >
                    {player.name}
                  </Txt>
                </View>
                <LinearGradient
                  colors={meclisMedals[place - 1]!}
                  style={{
                    marginTop: 6 * k,
                    height: STEPS[place - 1]! * k,
                    borderTopLeftRadius: 20 * k,
                    borderTopRightRadius: 20 * k,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                  }}
                >
                  {place === 1 && (
                    <Icon name="award" size={30 * k} color="#4A2C00" />
                  )}
                  <Txt
                    size={Math.round(30 * k)}
                    face="display"
                    weight="heavy"
                    color="#2B1650"
                  >
                    {player.rank}
                  </Txt>
                  <Txt
                    size={Math.round(16 * k)}
                    weight="heavy"
                    color="#2B1650"
                    tabular
                  >
                    {player.score}
                  </Txt>
                </LinearGradient>
              </Pop>
            );
          })}
        </View>
      </View>
      <View style={{ gap: 8 * k }}>
        {room.players.slice(3).map((player, i) => (
          <PlayerRow
            key={player.id}
            player={player}
            me={player.id === room.me?.id}
            delay={Math.min(1800, 600 + i * 60)}
            detail={t("meclis.correct.count", {
              correct: player.correct,
              total: room.count,
            })}
          />
        ))}
      </View>
    </View>
  );
}
