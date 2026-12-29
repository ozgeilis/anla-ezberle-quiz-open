import React, { useMemo } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Icon, Txt } from "../../components/ui";
import { useGameLibrary } from "../../storage/GameProvider";
import { JOURNEY_SIZE } from "../../domain/journey/catalog";
import { journeyProgress } from "../../domain/journey/progress";
import { useLanguage } from "../../localization/LanguageProvider";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
export function JourneySummary() {
  const { data } = useGameLibrary(),
    { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter();
  const tile = homeTile("teal", theme.dark);
  const p = useMemo(() => journeyProgress(data.games), [data.games]);
  return (
    <View
      testID="journey-summary"
      style={{
        gap: 12,
        padding: 18,
        borderRadius: 26,
        borderWidth: 2,
        borderColor: tile.edge,
        backgroundColor: tile.fill,
      }}
    >
      <Txt
        size={21}
        color={tile.ink}
        face="display"
        weight="bold"
        accessibilityRole="header"
      >
        {t("journey.profile")}
      </Txt>
      <Txt size={14} color={tile.ink} weight="bold">
        {t("journey.summary", { completed: p.completed })}
      </Txt>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t("journey.profile")}
        accessibilityValue={{ min: 0, max: JOURNEY_SIZE, now: p.completed }}
        style={{
          height: 12,
          backgroundColor: theme.dark ? "rgba(255,255,255,0.18)" : "#FFFFFF",
          borderRadius: 8,
        }}
      >
        <View
          style={{
            height: 12,
            width: `${(p.completed / JOURNEY_SIZE) * 100}%`,
            backgroundColor: theme.accent,
            borderRadius: 8,
          }}
        />
      </View>
      <Button
        title={t("journey.continue")}
        trailing="arrow-right"
        onPress={() => router.push("/journey")}
      />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Icon name="star" size={18} color={theme.goldInk} />
        <Txt size={14} weight="bold" color={tile.ink}>
          {t("journey.stars", { stars: p.stars })}
        </Txt>
      </View>
    </View>
  );
}
