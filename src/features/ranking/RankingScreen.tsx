import { RankingReadiness } from "./RankingReadiness";
import { GameIllustration } from "../../components/game/GameIllustration";
import { useLanguage } from "../../localization/LanguageProvider";
import { presentSocialText } from "../../localization/social-presentation";
import { getLevelFromXp } from "../../domain/scoring/levels";
import React, { useState } from "react";
import { View, Switch, useWindowDimensions } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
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
import { useTheme } from "../../theme/tokens";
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
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          paddingVertical: 4,
          marginBottom: 16,
        }}
      >
        <View style={{ flex: 1, gap: 8 }}>
          <Txt size={22} face="display" weight="semibold">
            {tr("ranking.hero.title")}
          </Txt>
          <Txt size={13} color={theme.muted}>
            {tr("ranking.hero.detail")}
          </Txt>
        </View>
        <GameIllustration name="progress" size={88} />
      </View>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: "row",
          gap: 4,
          padding: 4,
          backgroundColor: theme.panel,
          borderRadius: 18,
          marginBottom: 18,
        }}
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
              borderRadius: 14,
              backgroundColor: section === key ? theme.card : "transparent",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Txt
              size={13}
              weight={section === key ? "semibold" : "medium"}
              color={section === key ? theme.accent : theme.text}
              style={{ textAlign: "center" }}
            >
              {tr(key === "personal" ? "ranking.section.personalShort" : title)}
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
        {tr("journey.rankingRule")}
      </Txt>
      {value && <RankingReadiness self={value.self} scope={scope} />}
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
              onPress={() => router.push("/settings/profile")}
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
          {scope === "global" && value.self.entry && (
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
/** Real ranked entries only: no invented places or decorative podium bars. */
function Podium({
  entries,
  onPlayer,
}: {
  entries: LeaderboardEntry[];
  onPlayer: (p: SocialPlayer) => void;
}) {
  const { t: tr, locale } = useLanguage(),
    t = useTheme(),
    { width, fontScale } = useWindowDimensions();
  if (!entries.length) return null;
  const stacked = width < 360 || fontScale > 1.35;
  const order = [2, 1, 3];
  const shown = [...entries].sort((a, b) =>
    stacked ? a.rank - b.rank : order.indexOf(a.rank) - order.indexOf(b.rank),
  );
  return (
    <View
      testID="ranking-podium"
      style={{
        flexDirection: stacked ? "column" : "row",
        alignItems: stacked ? "stretch" : "flex-end",
        gap: 10,
        paddingHorizontal: 8,
        paddingTop: 16,
        borderRadius: 24,
        backgroundColor: t.violetSurface,
      }}
    >
      {shown.map((e) => (
        <Tap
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
            gap: 8,
            alignItems: "center",
            paddingTop: 8,
          }}
        >
          <Avatar variant={e.player.avatar} size={e.rank === 1 ? 64 : 52} />
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 16,
              backgroundColor: e.rank === 1 ? t.goldSurface : t.card,
              flexDirection: "row",
              gap: 4,
              alignItems: "center",
            }}
          >
            <Icon
              name="award"
              size={18}
              color={e.rank === 1 ? t.goldInk : t.accent}
            />
            <Txt size={18} weight="bold">
              {e.rank}
            </Txt>
          </View>
          <View
            style={{
              minHeight: stacked
                ? 60
                : e.rank === 1
                  ? 128
                  : e.rank === 2
                    ? 110
                    : 94,
              width: "100%",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: 3,
              padding: 9,
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
              backgroundColor: t.card,
            }}
          >
            <Txt
              size={14}
              weight="bold"
              numberOfLines={2}
              style={{ textAlign: "center" }}
            >
              {e.player.name}
            </Txt>
            <Txt size={11} color={t.muted} numberOfLines={1}>
              @{e.player.username}
            </Txt>
            <Txt size={17} color={t.accent} weight="bold" tabular>
              {e.player.xp.toLocaleString(locale)}
            </Txt>
            <Txt size={10} color={t.muted}>
              XP
            </Txt>
          </View>
        </Tap>
      ))}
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
        gap: 10,
        paddingHorizontal: 12,
        paddingVertical: 14,
        minHeight: 76,
        borderRadius: own ? 16 : 0,
        borderBottomWidth: 1,
        borderColor: t.border,
        backgroundColor: own ? t.mintSurface : "transparent",
      }}
    >
      <Txt
        face="display"
        weight="semibold"
        size={18}
        color={own ? t.accent : t.muted}
        tabular
        style={{ width: 28, textAlign: "center" }}
      >
        {e.rank}
      </Txt>
      <Avatar variant={e.player.avatar} size={36} />
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Txt size={14} weight="semibold" numberOfLines={2}>
          {e.player.name}
        </Txt>
        <Txt size={11} color={t.muted} numberOfLines={1}>
          @{e.player.username} ·{" "}
          {tr("player.level", { level: getLevelFromXp(e.player.xp) })}
        </Txt>
      </View>
      <View style={{ alignItems: "flex-end", maxWidth: "32%" }}>
        <Txt
          size={18}
          face="display"
          weight="semibold"
          color={t.accent}
          tabular
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {e.player.xp.toLocaleString(locale)}
        </Txt>
        <Txt size={10} color={t.muted}>
          XP
        </Txt>
      </View>
    </Tap>
  );
}
