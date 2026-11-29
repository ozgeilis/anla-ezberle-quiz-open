import { useLanguage } from "../../localization/LanguageProvider";
import { presentSocialText } from "../../localization/social-presentation";
import { getLevelFromXp } from "../../domain/scoring/levels";
import React, { useState } from "react";
import { View, Switch, useWindowDimensions } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Avatar, Scene, Pattern, Medal } from "../../components/game/Artwork";
import {
  Button,
  Card,
  Dialog,
  Icon,
  Page,
  Tap,
  Txt,
} from "../../components/ui";
import { SettingsButton } from "../../components/ui/SettingsButton";
import { colors as c, gradients, shadows, useTheme } from "../../theme/tokens";
import { PublicAchievements } from "../achievements/PublicAchievements";
import { onlineConfigured } from "../online/client";
import { useOnlineAuth } from "../online/OnlineProvider";
import type { LeaderboardEntry, SocialPlayer } from "../online/types";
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
  return (
    <Page
      title={tr("ranking.title")}
      right={<SettingsButton />}
      subtitle={tr("ranking.subtitle")}
    >
      <LinearGradient
        colors={gradients.hero}
        style={{
          borderRadius: 18,
          padding: 12,
          overflow: "hidden",
          minHeight: 96,
          borderWidth: 1,
          borderColor: c.gold,
          marginBottom: 18,
        }}
      >
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ position: "absolute", inset: 0, opacity: 0.35 }}
        >
          <Scene />
          <Pattern opacity={0.15} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1, gap: 8 }}>
            <Txt color={c.gold} size={12} weight="heavy">
              {tr("ranking.hero.eyebrow")}
            </Txt>
            <Txt color={c.white} size={18} weight="heavy">
              {tr("ranking.hero.title")}
            </Txt>
            <Txt color={c.white} size={12}>
              {tr("ranking.hero.detail")}
            </Txt>
          </View>
          <Medal size={48} />
        </View>
      </LinearGradient>
      <View
        accessibilityRole="tablist"
        style={{ flexDirection: "row", gap: 6, marginBottom: 18 }}
      >
        {sections.map(([key, title]) => (
          <Tap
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
              borderRadius: 17,
              borderWidth: section === key ? 2 : 1,
              borderColor: section === key ? c.gold : theme.border,
              backgroundColor: section === key ? theme.mintSurface : theme.card,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Txt
              size={12}
              weight="heavy"
              color={section === key ? theme.accent : theme.text}
              style={{ textAlign: "center" }}
            >
              {tr(title)}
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
        />
      )}
    </Page>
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
    <Card style={{ gap: 14, alignItems: "center", padding: 24 }}>
      <Icon name="shield" size={32} color={t.accent} />
      <Txt size={21} weight="heavy" style={{ textAlign: "center" }}>
        {title}
      </Txt>
      <Txt color={t.muted} style={{ textAlign: "center" }}>
        {text}
      </Txt>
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
    </Card>
  );
}
function OnlineRanking({
  actor,
  scope,
}: {
  actor: string;
  scope: "global" | "friends";
}) {
  const { t: tr, language, locale } = useLanguage();
  const router = useRouter();
  const { value, status, error, load, preference, busy } = useLeaderboard(
      actor,
      scope,
    ),
    t = useTheme();
  const [player, setPlayer] = useState<SocialPlayer | null>(null);
  return (
    <View style={{ gap: 14 }}>
      <Txt size={12} color={t.muted}>
        {tr("ranking.rules")}
      </Txt>
      {value && (
        <Podium
          entries={value.entries.filter((e) => e.rank <= 3)}
          onPlayer={setPlayer}
        />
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
              onPress={() => router.push("/settings")}
            />
          )}
        </Card>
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
          {scope === "global" &&
            value.self.entry &&
            !value.entries.some((e) => e.player.id === actor) && (
              <Card style={{ backgroundColor: t.mintSurface, gap: 5 }}>
                <Txt weight="heavy" color={t.accent}>
                  {tr("ranking.ownRank", { rank: value.self.entry.rank })}
                </Txt>
                <Txt>
                  {tr("ranking.ownSummary", {
                    xp: value.self.xp,
                    games: value.self.games,
                  })}
                </Txt>
              </Card>
            )}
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
        </>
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
function Podium({
  entries,
  onPlayer,
}: {
  entries: LeaderboardEntry[];
  onPlayer: (p: SocialPlayer) => void;
}) {
  const { t: tr } = useLanguage();
  const t = useTheme(),
    { width } = useWindowDimensions();
  if (!entries.length) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 8,
        alignItems: "flex-end",
        marginVertical: 8,
      }}
    >
      {[...entries]
        .sort((a, b) =>
          entries.length === 3
            ? [2, 1, 3].indexOf(a.rank) - [2, 1, 3].indexOf(b.rank)
            : a.rank - b.rank,
        )
        .map((e) => {
          const paint =
            e.rank === 1
              ? (["#FFE79C", "#F7B72E"] as const)
              : e.rank === 2
                ? (["#F0FAFF", "#A9CDE5"] as const)
                : (["#FFD6AA", "#DF8D4D"] as const);
          return (
            <Tap
              fill
              key={e.player.id}
              label={tr("ranking.player.label", {
                rank: e.rank,
                name: e.player.name,
                username: e.player.username,
                xp: e.player.xp,
              })}
              onPress={() => onPlayer(e.player)}
              style={{
                flex: 1,
                minWidth: 0,
                borderRadius: 18,
                borderWidth: 2,
                borderColor: paint[1],
                overflow: "hidden",
                backgroundColor: t.card,
                boxShadow: shadows.card,
              }}
            >
              <LinearGradient
                colors={paint}
                style={{
                  alignItems: "center",
                  paddingVertical: e.rank === 1 ? 12 : 8,
                  paddingHorizontal: 6,
                  gap: 10,
                }}
              >
                <Icon name="award" color="#613500" size={20} />
                <Txt weight="heavy" size={16} color="#173B46">
                  {e.rank}.
                </Txt>
                <Avatar variant={e.player.avatar} size={36} />
              </LinearGradient>
              <View style={{ padding: 9, gap: 4, alignItems: "center" }}>
                <Txt
                  size={width < 360 ? 12 : 14}
                  weight="heavy"
                  numberOfLines={2}
                  style={{ textAlign: "center" }}
                >
                  {e.player.name}
                </Txt>
                <Txt size={10} color={t.muted} numberOfLines={1}>
                  @{e.player.username}
                </Txt>
                <Txt size={14} weight="semibold" color={t.accent}>
                  {e.player.xp} XP
                </Txt>
                <Txt size={10} color={t.muted}>
                  {tr("ranking.player.summary", {
                    level: getLevelFromXp(e.player.xp),
                    games: e.games,
                  })}
                </Txt>
              </View>
            </Tap>
          );
        })}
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
  const { t: tr } = useLanguage();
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
        gap: 10,
        padding: 12,
        minHeight: 64,
        borderRadius: 16,
        borderWidth: own ? 2 : 1,
        borderColor: own ? c.gold : t.border,
        backgroundColor: own ? t.mintSurface : t.card,
      }}
    >
      <Txt weight="heavy" size={16} style={{ minWidth: 26 }}>
        {e.rank}
      </Txt>
      <Avatar variant={e.player.avatar} size={36} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt weight="heavy" numberOfLines={1}>
          {e.player.name}
        </Txt>
        <Txt size={11} color={t.muted} numberOfLines={1}>
          @{e.player.username} ·{" "}
          {tr("player.level", { level: getLevelFromXp(e.player.xp) })}
        </Txt>
      </View>
      <Txt size={14} weight="heavy" color={t.accent}>
        {e.player.xp} XP
      </Txt>
    </Tap>
  );
}
