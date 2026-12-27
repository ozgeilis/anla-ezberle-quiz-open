import React, { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Dialog, Page, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { presentSocialText } from "../../localization/social-presentation";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { PublicAchievements } from "../achievements/PublicAchievements";
import { useInbox } from "./InboxProvider";
import { PlayerBanner, type PlayerFact, PlayerFacts } from "./PlayerBanner";
import { PlayerSafetyActions } from "./safety/PlayerSafetyActions";
import type { SocialPlayer } from "./types";
import { useFriendAction } from "./useFriendAction";
import { usePlayerPage } from "./usePlayerPage";

/** Two bars on one scale: the visitor and the visited. */
function Versus({ player, ownXp }: { player: SocialPlayer; ownXp: number }) {
  const { t: tr, locale } = useLanguage();
  const theme = useTheme();
  const { data } = useGameLibrary();
  const most = Math.max(1, player.xp, ownXp);
  const rows = [
    {
      key: "own",
      name: tr("playerPage.you"),
      avatar: data.profile.avatar,
      xp: ownXp,
      color: "#00827D",
    },
    {
      key: "other",
      name: player.name,
      avatar: player.avatar,
      xp: player.xp,
      color: "#6A45E8",
    },
  ].sort((a, b) => b.xp - a.xp);
  const gap = Math.abs(player.xp - ownXp).toLocaleString(locale);
  return (
    <View
      testID="player-versus"
      style={{
        gap: 14,
        padding: 16,
        borderRadius: 22,
        backgroundColor: theme.card,
        borderWidth: 1.5,
        borderColor: theme.border,
      }}
    >
      <Txt size={18} face="display" weight="bold" accessibilityRole="header">
        {ownXp === player.xp
          ? tr("playerPage.even")
          : ownXp > player.xp
            ? tr("playerPage.ahead", { xp: gap })
            : tr("playerPage.behind", { xp: gap })}
      </Txt>
      {rows.map((row) => (
        <View
          key={row.key}
          style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
        >
          <Avatar variant={row.avatar} size={40} />
          <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Txt
                size={14}
                weight="semibold"
                numberOfLines={1}
                style={{ flexShrink: 1 }}
              >
                {row.name}
              </Txt>
              <Txt size={14} weight="heavy" tabular>
                {row.xp.toLocaleString(locale)} XP
              </Txt>
            </View>
            <View
              style={{
                height: 12,
                borderRadius: 6,
                overflow: "hidden",
                backgroundColor: theme.track,
              }}
            >
              <View
                style={{
                  width: `${Math.max(3, (row.xp / most) * 100)}%`,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: row.color,
                }}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

/** A real page for one other player, opened from friends and from search. */
export function PlayerProfileScreen({ playerId }: { playerId: string }) {
  const { t: tr, language, locale } = useLanguage();
  const router = useRouter();
  const theme = useTheme();
  const inbox = useInbox();
  const page = usePlayerPage(playerId);
  const { actor, player, friendship, standing } = page;
  const friend = useFriendAction(actor, () => {
    page.reload();
    void inbox.refresh();
  });
  const [removing, setRemoving] = useState(false);
  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/online/players");
  const isFriend = friendship?.state === "accepted";
  const facts: PlayerFact[] = [];
  if (player) {
    if (standing?.entry)
      facts.push({
        key: "rank",
        icon: "award",
        tone: "gold",
        color: "#C77700",
        title: tr("playerPage.rank"),
        value: `${standing.entry.rank}.`,
      });
    facts.push({
      key: "xp",
      icon: "zap",
      tone: "teal",
      color: "#00827D",
      title: tr("playerPage.xp"),
      value: player.xp.toLocaleString(locale),
    });
    if (standing?.entry)
      facts.push({
        key: "week",
        icon: "calendar",
        tone: "blue",
        color: "#2F62D9",
        title: tr("playerPage.week"),
        value: (standing.week ?? 0).toLocaleString(locale),
      });
    if (standing?.entry)
      facts.push({
        key: "games",
        icon: "flag",
        tone: "coral",
        color: "#E8432E",
        title: tr("ranking.player.games"),
        value: standing.entry.games.toLocaleString(locale),
      });
  }
  const challenge = (
    <Button
      title={tr("players.challenge")}
      icon="zap"
      variant="coral"
      disabled={inbox.busy}
      onPress={() =>
        inbox.sendChallenge(playerId).then((sent) => {
          if (sent) router.push("/online/invitations");
        })
      }
    />
  );
  return (
    <Page title={tr("ranking.player.title")} onBack={back}>
      {!actor ? (
        <View style={{ gap: 14 }}>
          <Txt>{tr("players.signIn")}</Txt>
          <Button
            title={tr("players.signInButton")}
            onPress={() => router.push("/online")}
          />
        </View>
      ) : !player ? (
        <View style={{ gap: 14, alignItems: "center", paddingTop: 40 }}>
          {page.loading ? (
            <ActivityIndicator color={theme.accent} />
          ) : (
            <>
              <Txt style={{ textAlign: "center" }} accessibilityRole="alert">
                {page.error
                  ? presentSocialText(language, page.error)
                  : tr("playerPage.missing")}
              </Txt>
              {!!page.error && (
                <Button title={tr("common.retry")} onPress={page.reload} />
              )}
            </>
          )}
        </View>
      ) : (
        <View style={{ gap: 16 }} testID="player-page">
          <PlayerBanner player={player} withProgress />
          {friendship?.state === "pending" && friendship.incoming ? (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                fill
                title={tr("players.accept")}
                disabled={friend.busy}
                onPress={() =>
                  friend.run("friend_accept", { friendshipId: friendship.id })
                }
              />
              <Button
                fill
                title={tr("players.decline")}
                variant="outline"
                disabled={friend.busy}
                onPress={() =>
                  friend.run("friend_remove", { friendshipId: friendship.id })
                }
              />
            </View>
          ) : (
            <>
              {challenge}
              {friendship?.state === "pending" ? (
                <Button
                  title={tr("players.cancel")}
                  icon="clock"
                  variant="outline"
                  disabled={friend.busy}
                  onPress={() =>
                    friend.run("friend_remove", { friendshipId: friendship.id })
                  }
                />
              ) : (
                !isFriend &&
                !page.loading &&
                !page.error && (
                  <Button
                    title={tr("players.friend.add")}
                    icon="user-plus"
                    variant="violet"
                    disabled={friend.busy}
                    onPress={() => friend.run("friend_send", { playerId })}
                  />
                )
              )}
            </>
          )}
          {!!friend.notice && (
            <Txt accessibilityLiveRegion="polite" weight="semibold">
              {presentSocialText(language, friend.notice)}
            </Txt>
          )}
          {!!(friend.error || inbox.error) && (
            <Txt accessibilityRole="alert" color={theme.danger}>
              {presentSocialText(language, friend.error || inbox.error)}
            </Txt>
          )}
          <PlayerFacts facts={facts} />
          {standing && <Versus player={player} ownXp={standing.ownXp} />}
          <PublicAchievements player={player} />
          <View style={{ alignItems: "center" }}>
            {isFriend && (
              <Button
                title={tr("players.remove")}
                variant="outline"
                compact
                icon="user-minus"
                disabled={friend.busy}
                onPress={() => setRemoving(true)}
              />
            )}
            <PlayerSafetyActions
              key={`${actor}:${player.id}`}
              actor={actor}
              player={player}
              onBlocked={() => {
                void inbox.refresh();
                back();
              }}
            />
          </View>
          <Dialog
            visible={removing}
            title={tr("players.remove")}
            onClose={() => setRemoving(false)}
          >
            <Txt>{tr("playerPage.removeDetail", { name: player.name })}</Txt>
            <Button
              title={tr("players.remove")}
              accessibilityLabel={tr("playerPage.removeConfirm")}
              variant="danger"
              onPress={() => {
                setRemoving(false);
                if (friendship)
                  void friend.run("friend_remove", {
                    friendshipId: friendship.id,
                  });
              }}
            />
            <Button
              title={tr("common.cancel")}
              variant="outline"
              onPress={() => setRemoving(false)}
            />
          </Dialog>
        </View>
      )}
    </Page>
  );
}
