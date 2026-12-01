import { useLanguage } from "../../localization/LanguageProvider";
import {
  notificationCopyFor,
  localizedChallengeStatus,
  presentSocialText,
} from "../../localization/social-presentation";
import { PlayerSafetyActions } from "./safety/PlayerSafetyActions";
import { replyFriendRequest } from "./friendRequests";
import { getLevelFromXp } from "../../domain/scoring/levels";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Dialog, TextAction, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { PublicAchievements } from "../achievements/PublicAchievements";
import { useOnlineAuth } from "./OnlineProvider";
import { useInbox } from "./InboxProvider";
import { onlineMessage, onlineRequest } from "./client";
import { challengeStatus, InboxSelection } from "./notifications";
import type { Friendship, OnlineMatch } from "./types";
export function NotificationDetail({
  selection,
  onClose,
}: {
  selection: InboxSelection;
  onClose: () => void;
}) {
  const { t: tr, language } = useLanguage();
  const router = useRouter();
  const { fontScale } = useWindowDimensions();
  const { session } = useOnlineAuth(),
    inbox = useInbox(),
    theme = useTheme();
  const actor = session?.user.id;
  const read = inbox.read;
  const n = selection.kind === "notification" ? selection.notification : null;
  const friendKind =
    n?.kind === "friend_request" || n?.kind === "friend_accepted";
  const matchKind = n?.kind === "match_completed" || n?.kind === "turn_ready";
  const challengeId =
    selection.kind === "challenge"
      ? selection.challengeId
      : !friendKind && !matchKind
        ? n?.referenceId
        : undefined;
  const challenge = inbox.challenges.find((c) => c.id === challengeId);
  const [friend, setFriend] = useState<Friendship | null>(null),
    [match, setMatch] = useState<OnlineMatch | null>(null),
    [loading, setLoading] = useState(!!(friendKind || matchKind)),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [showProfile, setShowProfile] = useState(false),
    [readState, setRead] = useState(n && !n.read ? "pending" : "done"),
    [now, setNow] = useState(() => Date.now());
  const lock = useRef(false),
    alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      alive.current = false;
      clearInterval(timer);
    };
  }, []);
  const load = useCallback(async () => {
    if (!actor || !n || (!friendKind && !matchKind)) return;
    await Promise.resolve();
    if (!alive.current) return;
    setLoading(true);
    setError("");
    try {
      if (friendKind) {
        const value = await onlineRequest<{ friendships: Friendship[] }>(
          "friends",
          {},
          actor,
        );
        if (alive.current)
          setFriend(
            value.friendships.find((f) => f.id === n.referenceId) ?? null,
          );
      } else {
        const value = await onlineRequest<OnlineMatch>(
          "get",
          { matchId: n.referenceId },
          actor,
        );
        if (alive.current) setMatch(value);
      }
    } catch (e) {
      if (alive.current) setError(onlineMessage(e));
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [
    actor,
    n,
    friendKind,
    matchKind,
    setError,
    setFriend,
    setLoading,
    setMatch,
  ]);
  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);
  useEffect(() => {
    if (!n || n.read) return;
    let active = true;
    void read(n.id).then((ok) => {
      if (active) setRead(ok ? "done" : "failed");
    });
    return () => {
      active = false;
    };
  }, [n, read]);
  const status = challenge
    ? localizedChallengeStatus(challenge, language, now)
    : null;
  const player = friendKind ? friend?.player : challenge?.player;
  const title = n
    ? notificationCopyFor(n.kind, language).title
    : tr("inbox.detail.duelInvite");
  const action = async (fn: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      if (alive.current) setError(onlineMessage(e));
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };
  const friendReply = (accept: boolean) =>
    action(async () => {
      if (!actor || !friend || friend.state !== "pending" || !friend.incoming)
        return;
      const next = await replyFriendRequest(actor, friend, accept);
      if (!alive.current) return;
      setFriend(next);
      setNotice(
        accept
          ? tr("inbox.friend.acceptedDetail")
          : tr("inbox.notice.friendDeclined"),
      );
      await inbox.refresh();
    });
  const challengeReply = (reply: "accept" | "decline" | "cancel") =>
    action(async () => {
      if (!challenge) return;
      const state = challengeStatus(challenge, Date.now());
      if (reply === "cancel" ? !state.canCancel : !state.canReply) return;
      const next = await inbox.replyChallenge(challenge.id, reply);
      if (!next) {
        if (alive.current) setError(tr("inbox.notice.inviteFailed"));
        return;
      }
      if (alive.current)
        setNotice(
          reply === "accept"
            ? tr("inbox.notice.inviteAccepted")
            : reply === "decline"
              ? tr("inbox.notice.inviteDeclined")
              : tr("inbox.notice.inviteCancelled"),
        );
      await inbox.refresh();
    });
  const actionRow = {
    flexDirection: fontScale > 1.5 ? ("column" as const) : ("row" as const),
    gap: 8,
  };
  return (
    <Dialog
      back
      visible
      title={showProfile ? tr("inbox.detail.playerProfile") : title}
      onClose={onClose}
      scrollable
    >
      {showProfile && player ? (
        <View style={{ gap: 12, alignItems: "center" }}>
          <Avatar variant={player.avatar} size={64} />
          <Txt size={18} weight="bold" style={{ textAlign: "center" }}>
            {player.name}
          </Txt>
          <Txt size={12} color={theme.muted}>
            @{player.username}
          </Txt>
          <Txt size={14}>
            {tr("inbox.detail.onlineProgress", {
              level: getLevelFromXp(player.xp),
              xp: player.xp,
            })}
          </Txt>
          <PublicAchievements player={player} />
          <PlayerSafetyActions
            key={`${actor}:${player.id}`}
            actor={actor}
            player={player}
            onBlocked={() => {
              void inbox.refresh();
              onClose();
            }}
          />
          <TextAction
            title={tr("inbox.detail.back")}
            onPress={() => setShowProfile(false)}
          />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {loading && (
            <Txt size={14} color={theme.muted}>
              {tr("inbox.detail.loading")}
            </Txt>
          )}
          {!!player && (
            <View style={{ alignItems: "center", gap: 4 }}>
              <Avatar variant={player.avatar} size={60} />
              <Txt size={18} weight="bold" style={{ textAlign: "center" }}>
                {player.name}
              </Txt>
              <Txt size={12} color={theme.muted}>
                @{player.username}
              </Txt>
            </View>
          )}
          {friendKind && !loading && !friend && !notice && !error && (
            <Txt size={14} color={theme.muted}>
              {tr("inbox.detail.friendMissing")}
            </Txt>
          )}
          {friend && (
            <Txt size={14} style={{ textAlign: "center" }}>
              {friend.state === "accepted"
                ? tr("inbox.detail.friendAccepted")
                : friend.incoming
                  ? tr("inbox.detail.friendIncoming")
                  : tr("inbox.detail.friendWaiting")}
            </Txt>
          )}
          {friend?.state === "pending" && friend.incoming && (
            <View style={actionRow}>
              <Button
                fill
                compact
                title={tr("social.decline")}
                variant="outline"
                disabled={busy || loading}
                onPress={() => void friendReply(false)}
              />
              <Button
                fill
                compact
                title={tr("social.accept")}
                disabled={busy || loading}
                loading={busy}
                onPress={() => void friendReply(true)}
              />
            </View>
          )}
          {!!challengeId && !challenge && (
            <Txt size={14} color={theme.muted}>
              {tr("inbox.detail.inviteMissing")}
            </Txt>
          )}
          {!!status && (
            <Txt size={14} weight="semibold" style={{ textAlign: "center" }}>
              {status.title}
            </Txt>
          )}
          {status?.canReply && (
            <View style={actionRow}>
              <Button
                fill
                compact
                title={tr("social.decline")}
                accessibilityLabel={tr("inbox.detail.declineDuel")}
                variant="outline"
                disabled={busy || inbox.busy}
                onPress={() => void challengeReply("decline")}
              />
              <Button
                fill
                compact
                title={tr("social.accept")}
                accessibilityLabel={tr("inbox.detail.acceptDuel")}
                disabled={busy || inbox.busy}
                loading={busy || inbox.busy}
                onPress={() => void challengeReply("accept")}
              />
            </View>
          )}
          {status?.canCancel && (
            <TextAction
              title={tr("inbox.detail.cancelDuel")}
              disabled={busy || inbox.busy}
              onPress={() => void challengeReply("cancel")}
            />
          )}
          {challenge?.matchId && (
            <Button
              title={
                challenge.matchState === "completed"
                  ? tr("inbox.detail.results")
                  : tr("inbox.detail.match")
              }
              disabled={busy}
              onPress={() => {
                onClose();
                router.push({
                  pathname: "/online",
                  params: { match: challenge.matchId! },
                });
              }}
            />
          )}
          {match && (
            <View style={{ gap: 12 }}>
              <Txt size={14} weight="semibold">
                {match.state === "completed"
                  ? tr("inbox.detail.completed")
                  : match.state === "expired"
                    ? tr("inbox.detail.expired")
                    : match.state === "cancelled"
                      ? tr("inbox.detail.cancelled")
                      : tr("inbox.detail.incomplete")}
              </Txt>
              {match.players.map((p) => (
                <Txt size={14} key={p.slot}>
                  {p.name}
                  {match.state === "completed" && p.score !== null
                    ? ` · ${tr("inbox.detail.score", { score: p.score })}`
                    : ""}
                </Txt>
              ))}
              <Button
                title={
                  match.state === "completed"
                    ? tr("inbox.detail.results")
                    : tr("inbox.detail.match")
                }
                disabled={busy}
                onPress={() => {
                  onClose();
                  router.push({
                    pathname: "/online",
                    params: { match: match.id },
                  });
                }}
              />
            </View>
          )}
          {!!player && (
            <TextAction
              title={tr("inbox.detail.profile")}
              disabled={busy}
              onPress={() => setShowProfile(true)}
            />
          )}
          {!!notice && (
            <Txt
              size={13}
              accessibilityLiveRegion="polite"
              color={theme.success}
            >
              {presentSocialText(language, notice)}
            </Txt>
          )}
          {!!error && (
            <View style={{ gap: 4 }}>
              <Txt size={13} accessibilityRole="alert" color={theme.danger}>
                {presentSocialText(language, error)}
              </Txt>
              <TextAction
                title={tr("inbox.detail.refresh")}
                disabled={busy || loading}
                onPress={() =>
                  void action(async () => {
                    await inbox.refresh();
                    await load();
                  })
                }
              />
            </View>
          )}
          {readState === "failed" && (
            <View style={{ gap: 4 }}>
              <Txt size={12} accessibilityRole="alert" color={theme.danger}>
                {tr("inbox.detail.readFailed")}
              </Txt>
              <TextAction
                title={tr("inbox.detail.retryRead")}
                onPress={() => {
                  if (!n) return;
                  setRead("pending");
                  void read(n.id).then((ok) => {
                    if (alive.current) setRead(ok ? "done" : "failed");
                  });
                }}
              />
            </View>
          )}
        </View>
      )}
    </Dialog>
  );
}
