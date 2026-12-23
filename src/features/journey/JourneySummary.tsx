import React, { useMemo } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Icon, Txt } from "../../components/ui";
import { useGameLibrary } from "../../storage/GameProvider";
import { journeyProgress } from "../../domain/journey/progress";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
import { JourneyArt } from "./JourneyArt";
export function JourneySummary({ hero = false }: { hero?: boolean }) {
  const { data } = useGameLibrary(),
    { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter();
  const p = useMemo(() => journeyProgress(data.games), [data.games]);
  return (
    <View
      testID="journey-summary"
      style={{
        gap: 12,
        padding: hero ? 0 : 18,
        borderRadius: 24,
        backgroundColor: hero ? "transparent" : theme.violetSurface,
      }}
    >
      <Txt
        size={hero ? 28 : 20}
        face="display"
        weight="bold"
        accessibilityRole="header"
      >
        {hero
          ? t(p.completed ? "journey.hero" : "journey.begin")
          : t("journey.profile")}
      </Txt>
      <Txt size={14} color={theme.accent} weight="semibold">
        {hero
          ? t("journey.of", { stage: p.unlocked, total: 100 })
          : t("journey.summary", { completed: p.completed })}
      </Txt>
      {hero ? (
        <JourneyArt style={{ height: 190, marginVertical: -8 }} />
      ) : (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={t("journey.profile")}
          accessibilityValue={{ min: 0, max: 100, now: p.completed }}
          style={{ height: 8, backgroundColor: theme.track, borderRadius: 8 }}
        >
          <View
            style={{
              height: 8,
              width: `${p.completed}%`,
              backgroundColor: theme.accent,
              borderRadius: 8,
            }}
          />
        </View>
      )}
      <Button
        title={t("journey.continue")}
        trailing="arrow-right"
        variant={hero ? "coral" : "green"}
        onPress={() => router.push("/journey")}
      />
      {!hero && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Icon name="star" size={16} color={theme.goldInk} />
          <Txt size={12} color={theme.muted}>
            {t("journey.stars", { stars: p.stars })}
          </Txt>
        </View>
      )}
    </View>
  );
}
