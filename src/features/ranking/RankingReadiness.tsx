import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Icon, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
import type { LeaderboardResult, RankingPeriod } from "../online/types";
import { rankingReadiness } from "./readiness";
export function RankingReadiness({
  self,
  scope,
  period,
  busy,
  onJoin,
}: {
  self: LeaderboardResult["self"];
  scope: "global" | "friends";
  period: RankingPeriod;
  busy: boolean;
  onJoin: () => void;
}) {
  const { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter(),
    checks = rankingReadiness(self, scope, period);
  if (Object.values(checks).every(Boolean)) return null;
  return (
    <View
      testID="ranking-readiness"
      style={{
        padding: 18,
        borderRadius: 22,
        backgroundColor: theme.violetSurface,
        gap: 12,
      }}
    >
      <Txt size={18} weight="bold">
        {t("ranking.join.title")}
      </Txt>
      <Txt size={13} color={theme.muted}>
        {t("journey.rankingDetail")}
      </Txt>
      {(["username", "visibility", "verifiedGame"] as const).map((key) => (
        <View
          key={key}
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <Icon
            name={checks[key] ? "check-circle" : "circle"}
            size={18}
            color={checks[key] ? theme.success : theme.muted}
          />
          <Txt size={13} style={{ flex: 1 }}>
            {t(`ranking.join.${key}`)}
          </Txt>
        </View>
      ))}
      {!checks.participation && (
        <Button
          title={t("ranking.join.title")}
          icon="award"
          disabled={busy}
          onPress={onJoin}
        />
      )}
      {(!checks.username || !checks.visibility) && (
        <Button
          title={t("ranking.join.profile")}
          variant="outline"
          icon="user"
          onPress={() => router.push("/settings/profile")}
        />
      )}
      {!checks.verifiedGame && (
        <Button
          title={t("journey.begin")}
          icon="play"
          onPress={() => router.push("/journey")}
        />
      )}
    </View>
  );
}
