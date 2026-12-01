import { useLanguage } from "../../../localization/LanguageProvider";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { Button } from "../../../components/ui";
import { NotificationCard, notificationCardStyles } from "./NotificationCard";
import type { Friendship } from "../types";
export function FriendRequestCard({
  friend,
  accepted,
  time,
  unread,
  busy,
  onReply,
  onOpen,
}: {
  friend?: Friendship | null;
  accepted: boolean;
  time: string;
  unread: boolean;
  busy: boolean;
  onReply: (accept: boolean) => Promise<void>;
  onOpen: () => void;
}) {
  const { t: tr } = useLanguage();
  const { fontScale } = useWindowDimensions();
  const actionable =
    !accepted && friend?.state === "pending" && friend.incoming;
  const name = friend?.player?.name;
  return (
    <NotificationCard
      title={accepted ? tr("inbox.friend.accepted") : tr("inbox.friend.title")}
      summary={
        accepted
          ? name
            ? tr("inbox.friend.connected", { name })
            : tr("inbox.friend.acceptedDetail")
          : name
            ? tr("inbox.friend.request", { name })
            : tr("inbox.friend.status")
      }
      player={friend?.player}
      time={time}
      unread={unread}
      icon={accepted ? "user-check" : "user-plus"}
      tone={accepted ? "success" : actionable ? "active" : "neutral"}
      onOpen={onOpen}
    >
      {actionable && (
        <View
          style={[
            notificationCardStyles.actions,
            fontScale > 1.4 && { flexDirection: "column" },
          ]}
        >
          <Button
            compact
            fill
            title={tr("social.accept")}
            accessibilityLabel={tr("inbox.friend.acceptLabel", {
              name: name ?? tr("social.player"),
            })}
            icon="check"
            disabled={busy}
            onPress={() => onReply(true)}
          />
          <Button
            compact
            fill
            title={tr("social.decline")}
            accessibilityLabel={tr("inbox.friend.declineLabel", {
              name: name ?? tr("social.player"),
            })}
            variant="outline"
            disabled={busy}
            onPress={() => onReply(false)}
          />
        </View>
      )}
    </NotificationCard>
  );
}
