import { RankingReadiness } from "./RankingReadiness";
import { useLanguage } from "../../localization/LanguageProvider";
import { presentSocialText } from "../../localization/social-presentation";
import { getLevelFromXp } from "../../domain/scoring/levels";
import React, { useEffect, useState } from "react";
import { ScrollView, View, Switch } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Card, Dialog, Icon, Tap, Txt } from "../../components/ui";
import { SettingsButton } from "../../components/ui/SettingsButton";
import { useTheme } from "../../theme/tokens";
import { PublicAchievements } from "../achievements/PublicAchievements";
import { onlineConfigured } from "../online/client";
import { useOnlineAuth } from "../online/OnlineProvider";
import type {
  LeaderboardEntry,
  LeaderboardResult,
  SocialPlayer,
} from "../online/types";
import { Podium } from "./Podium";
import { PersonalRecords } from "./PersonalRecords";
import { useLeaderboard } from "./useLeaderboard";
const sections = [
  ["global", "ranking.section.global"],
  ["friends", "ranking.section.friends"],
  ["personal", "ranking.section.personal"],
] as const;
export function RankingScreen() {
  const { t: tr } = useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams<{ section?: string }>(),
    theme = useTheme();
  const section =
    params.section === "personal"
      ? "personal"
      : params.section === "friends"
        ? "friends"
        : "global";
  const auth = useOnlineAuth();
  const [own, setOwn] = useState<LeaderboardResult["self"] | null>(null);
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        contentContainerStyle={{
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
          paddingHorizontal: 20,
          paddingTop: 18,
          paddingBottom: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <Txt
            face="display"
            size={32}
            weight="bold"
            accessibilityRole="header"
            style={{ flex: 1, lineHeight: 40 }}
          >
            {tr("ranking.title")}
          </Txt>
          <SettingsButton />
        </View>
        <View
          accessibilityRole="tablist"
          style={{
            flexDirection: "row",
            gap: 4,
            padding: 4,
            backgroundColor: theme.dark ? theme.panel : "#E3E1FA",
            borderRadius: 28,
            marginBottom: 16,
          }}
        >
          {sections.map(([key, title]) => (
            <Tap
              fill
              key={key}
              role="tab"
              label={tr(title)}
              selected={section === key}
              onPress={() => router.setParams({ section: key })}
              style={{
                flex: 1,
                minHeight: 48,
                paddingHorizontal: 5,
                paddingVertical: 9,
                borderRadius: 24,
                backgroundColor:
                  section === key ? theme.primary : "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Txt
                size={15}
                weight={section === key ? "bold" : "semibold"}
                color={section === key ? theme.onPrimary : theme.text}
                style={{ textAlign: "center" }}
              >
                {tr(
                  key === "personal" ? "ranking.section.personalShort" : title,
                )}
              </Txt>
            </Tap>
          ))}
        </View>
        {section === "personal" ? (
          <>
            <Txt size={13} color={theme.muted}>
              {tr("ranking.personal.detail")}
            </Txt>
            <PersonalRecords />
          </>
        ) : !onlineConfigured ? (
          <Gate
            title={tr("ranking.gate.unconfigured")}
            text={tr("ranking.gate.local")}
          />
        ) : !auth.ready ? (
          <Gate
            title={tr("ranking.gate.checking")}
            text={tr("ranking.gate.session")}
          />
        ) : !auth.session ? (
          <Gate
            title={
              auth.needsVerification
                ? tr("ranking.gate.verify")
                : tr("ranking.gate.signIn")
            }
            text={
              auth.needsVerification
                ? tr("ranking.gate.verifyDetail")
                : tr("ranking.gate.signInDetail")
            }
            action
          />
        ) : (
          <OnlineRanking
            key={`${auth.session.user.id}:${section}`}
            actor={auth.session.user.id}
            scope={section}
            onOwn={setOwn}
          />
        )}
      </ScrollView>
      {section === "global" && own?.entry && <OwnRank entry={own.entry} />}
    </View>
  );
}
function Gate({
  title,
  text,
  action = false,
}: {
  title: string;
  text: string;
  action?: boolean;
}) {
  const { t: tr } = useLanguage();
  const router = useRouter();
  const t = useTheme();
  return (
    <View style={{ gap: 14, paddingVertical: 24 }}>
      <Icon name="shield" size={32} color={t.accent} />
      <Txt size={21} face="display" weight="semibold">
        {title}
      </Txt>
      <Txt color={t.muted}>{text}</Txt>
      {action && (
        <>
          <Button
            title={tr("ranking.gate.signInButton")}
            icon="log-in"
            onPress={() => router.push("/online")}
          />
          <Button
            title={tr("ranking.gate.verifyButton")}
            variant="outline"
            onPress={() => router.push("/online/verify-email")}
          />
        </>
      )}
    </View>
  );
}
function OnlineRanking({
  actor,
  scope,
  onOwn,
}: {
  actor: string;
  scope: "global" | "friends";
  onOwn: (self: LeaderboardResult["self"] | null) => void;
}) {
  const { t: tr, language, locale } = useLanguage();
  const router = useRouter();
  const { value, status, error, load, preference, busy } = useLeaderboard(
      actor,
      scope,
    ),
    t = useTheme();
  const [player, setPlayer] = useState<SocialPlayer | null>(null);
  const self = value?.self ?? null;
  useEffect(() => {
    onOwn(self);
    return () => onOwn(null);
  }, [self, onOwn]);
  return (
    <View style={{ gap: 14 }}>
      {value && <RankingReadiness self={value.self} scope={scope} />}
      {value && (
        <Podium
          entries={value.entries.filter((e) => e.rank <= 3)}
          onPlayer={setPlayer}
        />
      )}
      {busy && (
        <Txt accessibilityLiveRegion="polite" color={t.muted}>
          {status === "saving"
            ? tr("ranking.loading.preference")
            : status === "more"
              ? tr("ranking.loading.more")
              : value
                ? tr("ranking.loading.refresh")
                : tr("ranking.loading.first")}
        </Txt>
      )}
      {!!error && (
        <Card style={{ gap: 12, borderColor: t.danger }}>
          <Txt accessibilityRole="alert" color={t.danger}>
            {presentSocialText(language, error)}
          </Txt>
          {value && (
            <Txt size={12} color={t.muted}>
              {tr("ranking.error.stale")}
            </Txt>
          )}
          <Button
            title={tr("ranking.retry")}
            icon="refresh-cw"
            disabled={busy}
            onPress={() => void load()}
          />
        </Card>
      )}
      {value && (
        <>
          {!value.self.optIn && (
            <Txt size={12} color={t.muted}>
              {tr("ranking.optedOut")}
            </Txt>
          )}
          {value.entries.length === 0 && !busy && !error && (
            <Card style={{ gap: 14, alignItems: "center", padding: 24 }}>
              <Icon
                name={scope === "friends" ? "users" : "award"}
                size={36}
                color={t.goldInk}
              />
              <Txt weight="heavy" size={16} style={{ textAlign: "center" }}>
                {scope === "friends"
                  ? tr("ranking.empty.friends")
                  : tr("ranking.empty.global")}
              </Txt>
              <Txt color={t.muted} style={{ textAlign: "center" }}>
                {scope === "friends"
                  ? tr("ranking.empty.friendsDetail")
                  : tr("ranking.empty.globalDetail")}
              </Txt>
              {scope === "friends" && (
                <Button
                  title={tr("ranking.findFriends")}
                  icon="user-plus"
                  onPress={() => router.push("/online/players")}
                />
              )}
            </Card>
          )}
          {value.entries
            .filter((e) => e.rank > 3)
            .map((e) => (
              <RankRow
                key={e.player.id}
                entry={e}
                own={e.player.id === actor}
                onPress={() => setPlayer(e.player)}
              />
            ))}
          {!!value.nextCursor && (
            <Button
              title={
                status === "more" ? tr("ranking.loading") : tr("ranking.more")
              }
              icon="chevron-down"
              variant="outline"
              disabled={busy}
              onPress={() => void load(value.nextCursor)}
            />
          )}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <Txt size={12} color={t.muted} style={{ flex: 1 }}>
              {tr("ranking.updated")}{" "}
              {new Date(value.asOf).toLocaleTimeString(locale, {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Txt>
            <Tap
              label={tr("ranking.refresh.label")}
              disabled={busy}
              onPress={() => void load()}
              style={{
                minHeight: 44,
                padding: 10,
                flexDirection: "row",
                gap: 6,
                alignItems: "center",
              }}
            >
              <Icon name="refresh-cw" size={16} color={t.accent} />
              <Txt color={t.accent} size={12} weight="bold">
                {tr("ranking.refresh")}
              </Txt>
            </Tap>
          </View>
        </>
      )}
      {value && (
        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <View style={{ flex: 1 }}>
              <Txt weight="heavy">{tr("ranking.participation")}</Txt>
              <Txt size={12} color={t.muted}>
                {value.self.optIn
                  ? tr("ranking.participation.on")
                  : tr("ranking.participation.off")}
              </Txt>
            </View>
            <Switch
              accessibilityLabel={tr("ranking.participation.label")}
              disabled={busy}
              value={value.self.optIn}
              onValueChange={(v) => void preference(v)}
            />
          </View>
          <Txt size={12} color={t.muted}>
            {tr("ranking.participation.detail")}
          </Txt>
          {(!value.self.username || !value.self.discoverable) && (
            <Button
              title={tr("ranking.usernamePrivacy")}
              variant="outline"
              onPress={() => router.push("/settings/profile")}
            />
          )}
        </Card>
      )}
      {!!player && (
        <Dialog
          visible
          title={tr("ranking.player.title")}
          onClose={() => setPlayer(null)}
        >
          <View style={{ alignItems: "center", gap: 12 }}>
            <Avatar variant={player.avatar} size={64} />
            <Txt size={23} weight="heavy">
              {player.name}
            </Txt>
            <Txt color={t.accent}>@{player.username}</Txt>
            <Txt>
              {tr("ranking.player.xp", {
                level: getLevelFromXp(player.xp),
                xp: player.xp,
              })}
            </Txt>
            <PublicAchievements player={player} />
          </View>
        </Dialog>
      )}
    </View>
  );
}
/** The player's own place stays in view, above the tab bar. */
function OwnRank({ entry }: { entry: LeaderboardEntry }) {
  const { t: tr, locale } = useLanguage();
  const t = useTheme();
  return (
    <View
      testID="ranking-own"
      accessible
      accessibilityLabel={`${tr("ranking.ownRank", { rank: entry.rank })}, ${entry.player.xp} XP`}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginHorizontal: 16,
        marginVertical: 10,
        paddingHorizontal: 16,
        minHeight: 64,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: "#16B3A5",
        backgroundColor: t.dark ? "#0E4A53" : "#CFF6F0",
      }}
    >
      <Txt face="display" size={24} weight="bold" color={t.accent} tabular>
        {entry.rank}
      </Txt>
      <Avatar variant={entry.player.avatar} size={42} />
      <Txt
        size={17}
        weight="bold"
        numberOfLines={1}
        style={{ flex: 1, minWidth: 0 }}
      >
        {entry.player.name} · {tr("journey.you")}
      </Txt>
      <Txt size={17} weight="bold" tabular>
        {entry.player.xp.toLocaleString(locale)} XP
      </Txt>
    </View>
  );
}
function RankRow({
  entry: e,
  own,
  onPress,
}: {
  entry: LeaderboardEntry;
  own: boolean;
  onPress: () => void;
}) {
  const { t: tr, locale } = useLanguage();
  const t = useTheme();
  return (
    <Tap
      label={tr("ranking.player.label", {
        rank: e.rank,
        name: e.player.name,
        username: e.player.username,
        xp: e.player.xp,
      })}
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 9,
        minHeight: 62,
        borderRadius: 18,
        borderWidth: own ? 2 : 1.5,
        borderColor: own ? "#16B3A5" : t.border,
        backgroundColor: own ? t.mintSurface : t.card,
        boxShadow: "0px 2px 5px rgba(30, 30, 90, 0.07)",
      }}
    >
      <Txt
        face="display"
        weight="bold"
        size={19}
        tabular
        style={{ minWidth: 26, textAlign: "center" }}
      >
        {e.rank}
      </Txt>
      <Avatar variant={e.player.avatar} size={42} />
      <Txt
        size={16}
        weight="bold"
        numberOfLines={2}
        style={{ flex: 1, minWidth: 0 }}
      >
        {e.player.name}
      </Txt>
      <Txt size={16} weight="semibold" tabular numberOfLines={1}>
        {e.player.xp.toLocaleString(locale)} XP
      </Txt>
    </Tap>
  );
}
