import { useLanguage } from "../../../localization/LanguageProvider";
import { localizedChallengeStatus } from "../../../localization/social-presentation";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { Button, Txt } from "../../../components/ui";
import { useTheme } from "../../../theme/tokens";
import type { DirectChallenge } from "../types";
import { NotificationCard, notificationCardStyles } from "./NotificationCard";
export function GameInviteCard({
  challenge,
  time,
  unread,
  busy,
  now,
  onJoin,
  onLater,
  onOpen,
}: {
  challenge: DirectChallenge;
  time: string;
  unread?: boolean;
  busy: boolean;
  now: number;
  onJoin: () => Promise<void>;
  onLater: () => Promise<void>;
  onOpen: () => void;
}) {
  const { t: tr, language } = useLanguage();
  const theme = useTheme(),
    { fontScale } = useWindowDimensions();
  const state = localizedChallengeStatus(challenge, language, now),
    name = challenge.player?.name;
  const expired =
    challenge.state === "expired" ||
    (challenge.state === "pending" && !state.canReply && !state.canCancel);
  return (
    <NotificationCard
      title={expired ? tr("inbox.invite.expired") : tr("inbox.invite.title")}
      summary={
        state.canReply
          ? tr("inbox.invite.from", { name: name ?? tr("social.somePlayer") })
          : `${name ? `${name} · ` : ""}${state.title}`
      }
      player={challenge.player}
      icon={expired ? "clock" : "zap"}
      tone={
        state.canReply
          ? "active"
          : challenge.state === "accepted"
            ? "success"
            : "neutral"
      }
      time={time}
      unread={unread}
      onOpen={onOpen}
    >
      {state.canReply && (
        <>
          <Txt size={11} color={theme.accent}>
            {tr("inbox.duel")}
          </Txt>
          <View
            style={[
              notificationCardStyles.actions,
              fontScale > 1.4 && { flexDirection: "column" },
            ]}
          >
            <Button
              compact
              fill
              title={tr("inbox.join")}
              accessibilityLabel={tr("inbox.invite.joinLabel", {
                name: name ?? tr("social.player"),
              })}
              icon="play"
              disabled={busy}
              onPress={onJoin}
            />
            <Button
              compact
              fill
              title={tr("inbox.later")}
              accessibilityLabel={tr("inbox.invite.laterLabel", {
                name: name ?? tr("social.player"),
              })}
              variant="outline"
              disabled={busy}
              onPress={onLater}
            />
          </View>
        </>
      )}
    </NotificationCard>
  );
}
