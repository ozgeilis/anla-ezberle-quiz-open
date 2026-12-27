import { useLanguage } from "../../localization/LanguageProvider";
import {
  localizedNotificationTime,
  notificationCopyFor,
  presentSocialText,
} from "../../localization/social-presentation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Button, Card, Icon, Page, TextAction, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "./OnlineProvider";
import { useInbox } from "./InboxProvider";
import { useOpenPlayer } from "./useOpenPlayer";
import { NotificationDetail } from "./NotificationDetail";
import { newestFirst, type InboxSelection } from "./notifications";
import { NotificationCard } from "./notification-cards/NotificationCard";
import {
  NotificationSectionTabs,
  type NotificationSection,
} from "./notification-cards/NotificationSectionTabs";
import { FriendRequestCard } from "./notification-cards/FriendRequestCard";
import { GameInviteCard } from "./notification-cards/GameInviteCard";
import { useInboxFriends } from "./notification-cards/useInboxFriends";
import type { DirectChallenge, PlayerNotification } from "./types";

export function InboxScreen({
  invitations = false,
}: {
  invitations?: boolean;
}) {
  const { session } = useOnlineAuth();
  return (
    <NotificationList
      key={session?.user.id ?? "guest"}
      invitations={invitations}
    />
  );
}
function NotificationList({ invitations }: { invitations: boolean }) {
  const { t: tr, language } = useLanguage();
  const router = useRouter(),
    inbox = useInbox(),
    { session } = useOnlineAuth(),
    theme = useTheme();
  const { fontScale, width } = useWindowDimensions();
  const stackedActions = fontScale > 1.3 || width < 480;
  const actor = session?.user.is_anonymous ? undefined : session?.user.id;
  const [section, setSection] = useState<NotificationSection>(
      invitations ? "invites" : "all",
    ),
    [selection, setSelection] = useState<InboxSelection | null>(null),
    [reading, setReading] = useState(false),
    [notice, setNotice] = useState(""),
    [now, setNow] = useState(() => Date.now());
  const alive = useRef(true);
  const references = inbox.notifications
    .filter((n) => n.kind === "friend_request" || n.kind === "friend_accepted")
    .map((n) => `${n.kind}:${n.referenceId}`)
    .sort()
    .join(",");
  const friends = useInboxFriends(actor, references);
  const openPlayer = useOpenPlayer();
  // A request may have been answered on the player's own page.
  const { reload } = friends;
  useFocusEffect(useCallback(() => reload(), [reload]));
  useEffect(() => {
    alive.current = true;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      alive.current = false;
      clearInterval(timer);
    };
  }, []);
  const refresh = () => {
    friends.reload();
    void inbox.refresh();
  };
  const join = async (challenge: DirectChallenge, notificationId?: string) => {
    setNotice("");
    const next = await inbox.replyChallenge(challenge.id, "accept");
    if (!alive.current || !next) return;
    if (notificationId) void inbox.read(notificationId);
    if (next.matchId)
      router.push({ pathname: "/online", params: { match: next.matchId } });
    else setNotice(tr("inbox.accepted.notice"));
  };
  const later = async (notificationId?: string) => {
    // Deferring is deliberately not a decline, cancel or new backend state.
    const ok = !notificationId || (await inbox.read(notificationId));
    if (alive.current && ok) setNotice(tr("inbox.later.notice"));
  };
  const inviteCard = (
    c: DirectChallenge,
    notification?: PlayerNotification,
  ) => (
    <GameInviteCard
      key={notification?.id ?? c.id}
      challenge={c}
      now={now}
      time={localizedNotificationTime(
        notification?.createdAt ?? c.createdAt,
        language,
        now,
      )}
      unread={notification ? !notification.read : false}
      busy={inbox.busy}
      onJoin={() => join(c, notification?.id)}
      onLater={() => later(notification?.id)}
      onOpen={() =>
        setSelection(
          notification
            ? { kind: "notification", notification }
            : { kind: "challenge", challengeId: c.id },
        )
      }
    />
  );
  const notifications = newestFirst(inbox.notifications).filter(
    (n) =>
      section !== "requests" ||
      n.kind === "friend_request" ||
      n.kind === "friend_accepted",
  );
  const empty =
    section === "invites"
      ? inbox.challenges.length === 0
      : notifications.length === 0;
  const readAll =
    actor && inbox.unreadCount > 0 ? (
      <TextAction
        title={tr("inbox.allRead")}
        disabled={reading}
        onPress={() => {
          if (reading) return;
          setReading(true);
          void inbox.read("all").finally(() => {
            if (alive.current) setReading(false);
          });
        }}
      />
    ) : undefined;
  return (
    <Page
      title={invitations ? tr("inbox.invites") : tr("inbox.title")}
      subtitle={tr("inbox.subtitle")}
      right={stackedActions ? undefined : readAll}
    >
      {!actor ? (
        <Card style={{ gap: 12 }}>
          <Txt size={14}>{tr("inbox.signIn")}</Txt>
          <Button
            compact
            title={tr("inbox.signIn.button")}
            onPress={() => router.push("/online")}
          />
        </Card>
      ) : (
        <View style={{ gap: 12 }}>
          {stackedActions && readAll && (
            <View style={{ alignItems: "flex-end" }}>{readAll}</View>
          )}
          <NotificationSectionTabs value={section} onChange={setSection} />
          {!!(inbox.error || friends.error) && (
            <Card style={{ gap: 8 }}>
              <Txt size={13} accessibilityRole="alert" color={theme.danger}>
                {presentSocialText(language, inbox.error || friends.error)}
              </Txt>
              <TextAction title={tr("common.retry")} onPress={refresh} />
            </Card>
          )}
          {!!(notice || friends.notice) && (
            <Txt
              size={13}
              accessibilityLiveRegion="polite"
              color={theme.success}
            >
              {presentSocialText(language, notice || friends.notice)}
            </Txt>
          )}
          {(!inbox.ready || friends.loading) && !inbox.error && (
            <Txt size={13} color={theme.muted}>
              {tr("inbox.loading")}
            </Txt>
          )}
          {inbox.ready && empty && (
            <View style={{ paddingVertical: 24, alignItems: "center", gap: 8 }}>
              <Icon name="bell" size={28} color={theme.accent} />
              <Txt size={16} weight="bold">
                {section === "requests"
                  ? tr("inbox.empty.requests")
                  : section === "invites"
                    ? tr("inbox.empty.invites")
                    : tr("inbox.empty.all")}
              </Txt>
              <Txt size={13} color={theme.muted}>
                {tr("inbox.empty.detail")}
              </Txt>
            </View>
          )}
          {section === "invites"
            ? newestFirst(inbox.challenges).map((c) => inviteCard(c))
            : notifications.map((n) => {
                const onOpen = () =>
                  setSelection({ kind: "notification", notification: n });
                const time = localizedNotificationTime(
                  n.createdAt,
                  language,
                  now,
                );
                if (
                  n.kind === "friend_request" ||
                  n.kind === "friend_accepted"
                ) {
                  const friend = friends.friends.find(
                    (f) => f.id === n.referenceId,
                  );
                  return (
                    <FriendRequestCard
                      key={n.id}
                      friend={friend}
                      accepted={
                        n.kind === "friend_accepted" ||
                        friend?.state === "accepted"
                      }
                      time={time}
                      unread={!n.read}
                      busy={friends.busy || friends.loading}
                      onOpen={() => {
                        if (!friend?.player) return onOpen();
                        if (!n.read) void inbox.read(n.id);
                        openPlayer(friend.player);
                      }}
                      onReply={async (accept) => {
                        if (!friend) return;
                        const saved = await friends.reply(friend, accept);
                        if (alive.current && saved) {
                          await inbox.read(n.id);
                          await inbox.refresh();
                        }
                      }}
                    />
                  );
                }
                const c = inbox.challenges.find((c) => c.id === n.referenceId);
                if (n.kind === "challenge_received" && c)
                  return inviteCard(c, n);
                const copy = notificationCopyFor(n.kind, language);
                return (
                  <NotificationCard
                    key={n.id}
                    title={copy.title}
                    summary={copy.summary}
                    time={time}
                    unread={!n.read}
                    icon={copy.icon}
                    tone={
                      n.kind === "challenge_accepted" ? "success" : "neutral"
                    }
                    onOpen={onOpen}
                  />
                );
              })}
        </View>
      )}
      {!!selection && actor && (
        <NotificationDetail
          key={
            selection.kind === "notification"
              ? selection.notification.id
              : selection.challengeId
          }
          selection={selection}
          onClose={() => {
            setSelection(null);
            friends.reload();
          }}
        />
      )}
    </Page>
  );
}
