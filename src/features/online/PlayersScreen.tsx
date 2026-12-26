import React, { useCallback, useEffect, useState } from "react";
import { TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Icon, Page, Tap, Txt } from "../../components/ui";
import { bareInput } from "../../components/ui/styles";
import { getLevelFromXp } from "../../domain/scoring/levels";
import { useLanguage } from "../../localization/LanguageProvider";
import { presentSocialText } from "../../localization/social-presentation";
import { fonts, useTheme } from "../../theme/tokens";
import { SettingRow, SettingsGroup } from "../settings/SettingsLayout";
import { onlineMessage, onlineRequest } from "./client";
import { useInbox } from "./InboxProvider";
import { useOnlineAuth } from "./OnlineProvider";
import { rememberPlayer } from "./seen-players";
import type { Friendship, SocialPlayer } from "./types";
import { useFriendAction } from "./useFriendAction";
import { searchUsername } from "./usernames";

export function PlayersScreen() {
  const { session } = useOnlineAuth();
  return <Players key={session?.user.id ?? "guest"} />;
}
function Players() {
  const { language, locale, t: tr } = useLanguage();
  const router = useRouter();
  const theme = useTheme();
  const inbox = useInbox();
  const { session } = useOnlineAuth();
  const actor = session?.user.is_anonymous ? undefined : session?.user.id;
  const [query, setQuery] = useState("");
  const [players, setPlayers] = useState<SocialPlayer[]>([]);
  const [friends, setFriends] = useState<Friendship[]>([]);
  const [error, setError] = useState("");
  const [searchNotice, setSearchNotice] = useState(
    "Aramak için en az 3 küçük harf, rakam veya alt çizgi yaz.",
  );
  const [loaded, setLoaded] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!actor || !inbox.ready) return;
    let alive = true;
    onlineRequest<{ friendships: Friendship[] }>("friends", {}, actor)
      .then((value) => {
        if (alive) {
          setFriends(value.friendships);
          for (const f of value.friendships)
            if (f.player) rememberPlayer(f.player);
          setLoaded(true);
          setError("");
        }
      })
      .catch((e) => {
        if (alive) setError(onlineMessage(e));
      });
    return () => {
      alive = false;
    };
  }, [actor, revision, inbox.notifications, inbox.ready]);
  useEffect(() => {
    const normalized = searchUsername(query);
    if (!actor || !inbox.ready || !/^[a-z0-9_]{3,20}$/.test(normalized)) {
      return;
    }
    let alive = true;
    const timer = setTimeout(() => {
      setSearchNotice("Aranıyor…");
      onlineRequest<{ players: SocialPlayer[] }>(
        "player_search",
        { query: normalized },
        actor,
      )
        .then((value) => {
          if (alive) {
            value.players.forEach(rememberPlayer);
            setPlayers(value.players);
            setSearchNotice(
              value.players.length
                ? `${value.players.length} oyuncu bulundu.`
                : "Bulunabilir oyuncu bulunamadı.",
            );
          }
        })
        .catch((e) => {
          if (alive) setSearchNotice(onlineMessage(e));
        });
    }, 500);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [actor, query, revision, inbox.ready]);
  // A friendship may have changed on the player's own page.
  useFocusEffect(
    useCallback(() => {
      setRevision((n) => n + 1);
    }, []),
  );
  const friend = useFriendAction(actor, () => setRevision((n) => n + 1));
  const open = (player: SocialPlayer) => {
    rememberPlayer(player);
    router.push({
      pathname: "/online/player/[id]",
      params: { id: player.id },
    });
  };
  const requests = friends.filter((f) => f.state === "pending" && f.incoming);
  const accepted = friends.filter((f) => f.state === "accepted");
  const sent = friends.filter((f) => f.state === "pending" && !f.incoming);
  const searching = searchUsername(query).length > 0;
  /** One person per row; the row itself opens their profile. */
  const row = (
    key: string,
    player: SocialPlayer | null,
    trailing?: React.ReactNode,
  ) => (
    <View
      key={key}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 12,
      }}
    >
      {player ? (
        <View style={{ flex: 1, minWidth: 0 }}>
          <Tap
            label={tr("players.open", { name: player.name })}
            onPress={() => open(player)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              minHeight: 72,
              paddingHorizontal: 4,
              paddingVertical: 10,
            }}
          >
            <Avatar variant={player.avatar} size={50} />
            <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
              <Txt size={16} weight="bold" numberOfLines={1}>
                {player.name}
              </Txt>
              <Txt size={13} color={theme.muted} numberOfLines={1}>
                @{player.username}
              </Txt>
              <Txt
                size={13}
                weight="semibold"
                color={theme.accent}
                numberOfLines={1}
                tabular
              >
                {tr("player.level", { level: getLevelFromXp(player.xp) })} ·{" "}
                {player.xp.toLocaleString(locale)} XP
              </Txt>
            </View>
          </Tap>
        </View>
      ) : (
        <Txt style={{ flex: 1, padding: 16 }} color={theme.muted}>
          {tr("players.unavailable")}
        </Txt>
      )}
      {trailing}
    </View>
  );
  const round = (
    icon: "user-plus" | "zap" | "check" | "x",
    label: string,
    color: string,
    disabled: boolean,
    onPress: () => void,
  ) => (
    <Tap
      label={label}
      disabled={disabled}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: color,
      }}
    >
      <Icon name={icon} size={20} color="#FFFFFF" />
    </Tap>
  );
  const tag = (text: string) => (
    <Txt
      size={13}
      weight="semibold"
      color={theme.muted}
      style={{ maxWidth: 110, textAlign: "center" }}
    >
      {text}
    </Txt>
  );
  return (
    <Page title={tr("players.title")}>
      {!actor ? (
        <View style={{ gap: 16, alignItems: "center", paddingTop: 24 }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#6A45E8",
            }}
          >
            <Icon name="users" size={40} color="#FFFFFF" />
          </View>
          <Txt style={{ textAlign: "center" }}>{tr("players.signIn")}</Txt>
          <View style={{ alignSelf: "stretch" }}>
            <Button
              title={tr("players.signInButton")}
              onPress={() => router.push("/online")}
            />
          </View>
        </View>
      ) : (
        <View style={{ gap: 22 }}>
          <View style={{ gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                minHeight: 54,
                paddingHorizontal: 16,
                borderRadius: 27,
                borderWidth: 1.5,
                borderColor: theme.border,
                backgroundColor: theme.card,
              }}
            >
              <Icon name="search" size={20} color={theme.muted} />
              <TextInput
                accessibilityLabel={tr("players.search.label")}
                value={query}
                onChangeText={(value) => {
                  setQuery(value);
                  setPlayers([]);
                  setSearchNotice(
                    /^[a-z0-9_]{3,20}$/.test(searchUsername(value))
                      ? "Aranıyor…"
                      : "Aramak için en az 3 küçük harf, rakam veya alt çizgi yaz.",
                  );
                }}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={21}
                placeholder={tr("players.search.label")}
                placeholderTextColor={theme.muted}
                style={{
                  ...bareInput,
                  flex: 1,
                  minWidth: 0,
                  minHeight: 50,
                  fontFamily: fonts.regular,
                  fontSize: 16,
                  color: theme.text,
                }}
              />
            </View>
            {searching && (
              <Txt
                accessibilityLiveRegion="polite"
                size={13}
                color={theme.muted}
                style={{ paddingHorizontal: 16 }}
              >
                {presentSocialText(language, searchNotice)}
              </Txt>
            )}
          </View>
          {!!players.length && (
            <SettingsGroup inset={78}>
              {players.map((player) => {
                const existing = friends.find(
                  (f) => f.player?.id === player.id,
                );
                return row(
                  player.id,
                  player,
                  existing
                    ? tag(
                        existing.state === "accepted"
                          ? tr("players.friend.confirmed")
                          : existing.incoming
                            ? tr("players.friend.incoming")
                            : tr("players.friend.sent"),
                      )
                    : round(
                        "user-plus",
                        `${player.name}: ${tr("players.friend.add")}`,
                        "#6A45E8",
                        friend.busy || !loaded,
                        () =>
                          void friend.run("friend_send", {
                            playerId: player.id,
                          }),
                      ),
                );
              })}
            </SettingsGroup>
          )}
          {!!friend.notice && (
            <Txt accessibilityLiveRegion="polite" weight="semibold">
              {presentSocialText(language, friend.notice)}
            </Txt>
          )}
          {!!(error || friend.error || inbox.error) && (
            <View style={{ gap: 10 }}>
              <Txt accessibilityRole="alert" color={theme.danger}>
                {presentSocialText(
                  language,
                  error || friend.error || inbox.error,
                )}
              </Txt>
              {!!error && (
                <Button
                  title={tr("common.retry")}
                  variant="outline"
                  onPress={() => setRevision((n) => n + 1)}
                />
              )}
            </View>
          )}
          {!!requests.length && (
            <SettingsGroup title={tr("players.requests")} inset={78}>
              {requests.map((f) =>
                row(
                  f.id,
                  f.player,
                  <>
                    {round(
                      "check",
                      `${f.player?.name ?? ""}: ${tr("players.accept")}`,
                      "#178A4C",
                      friend.busy,
                      () =>
                        void friend.run("friend_accept", {
                          friendshipId: f.id,
                        }),
                    )}
                    {round(
                      "x",
                      `${f.player?.name ?? ""}: ${tr("players.decline")}`,
                      "#54617D",
                      friend.busy,
                      () =>
                        void friend.run("friend_remove", {
                          friendshipId: f.id,
                        }),
                    )}
                  </>,
                ),
              )}
            </SettingsGroup>
          )}
          {!loaded && !error && (
            <Txt color={theme.muted}>{tr("players.friends.loading")}</Txt>
          )}
          {loaded && !accepted.length && (
            <Txt color={theme.muted} style={{ textAlign: "center" }}>
              {tr("players.friends.empty")}
            </Txt>
          )}
          {!!accepted.length && (
            <SettingsGroup title={tr("players.friends")} inset={78}>
              {accepted.map((f) =>
                row(
                  f.id,
                  f.player,
                  f.player &&
                    round(
                      "zap",
                      `${f.player.name}: ${tr("players.challenge")}`,
                      "#E8432E",
                      inbox.busy,
                      () =>
                        void inbox.sendChallenge(f.player!.id).then((c) => {
                          if (c) router.push("/online/invitations");
                        }),
                    ),
                ),
              )}
            </SettingsGroup>
          )}
          {!!sent.length && (
            <SettingsGroup title={tr("players.friend.waiting")} inset={78}>
              {sent.map((f) =>
                row(
                  f.id,
                  f.player,
                  round(
                    "x",
                    `${f.player?.name ?? ""}: ${tr("players.cancel")}`,
                    "#54617D",
                    friend.busy,
                    () =>
                      void friend.run("friend_remove", { friendshipId: f.id }),
                  ),
                ),
              )}
            </SettingsGroup>
          )}
          <SettingsGroup>
            <SettingRow
              icon="bell"
              color="coral"
              title={tr("socialProfile.inbox")}
              value={inbox.unreadCount ? `${inbox.unreadCount}` : undefined}
              onPress={() => router.push("/online/inbox")}
            />
            <SettingRow
              icon="globe"
              color="blue"
              title={tr("players.online")}
              onPress={() => router.push("/online")}
            />
            <SettingRow
              icon="slash"
              color="slate"
              title={tr("players.blocked")}
              onPress={() => router.push("/online/blocked")}
            />
          </SettingsGroup>
        </View>
      )}
    </Page>
  );
}
