import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { View } from "react-native";
import { Button, Txt } from "../../components/ui";
import { JOURNEY_SIZE } from "../../domain/journey/catalog";
import { waitingChest } from "../../domain/journey/chests";
import { journeyProgress } from "../../domain/journey/progress";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { JourneyArt } from "../journey/JourneyArt";
import type { HomeSize } from "./size";

/**
 * The way back into the journey. Height the other rows leave over becomes
 * empty space around it: the picture stops growing at its largest size.
 */
export function HomeJourney({ room }: { room: HomeSize }) {
  const { data } = useGameLibrary(),
    { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter();
  const p = useMemo(() => journeyProgress(data.games), [data.games]);
  return (
    <View
      testID="journey-summary"
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: { small: 6, medium: 9, large: 14 }[room],
      }}
    >
      {/* Laid over its box, so the picture never asks for height itself. */}
      <View
        style={{
          flex: 1,
          alignSelf: "stretch",
          // The picture carries its own empty margin below.
          marginBottom: room === "large" ? -10 : -6,
          minHeight: room === "small" ? 60 : 90,
          maxHeight: { small: 112, medium: 136, large: 164 }[room],
        }}
      >
        <JourneyArt
          style={{ position: "absolute", width: "100%", height: "100%" }}
        />
      </View>
      <View style={{ alignItems: "center", gap: 2 }}>
        <Txt
          size={{ small: 16, medium: 18, large: 20 }[room]}
          face="display"
          weight="bold"
          maxFontSizeMultiplier={1.2}
          accessibilityRole="header"
          style={{ textAlign: "center" }}
        >
          {t(p.completed ? "journey.hero" : "journey.begin")}
        </Txt>
        <Txt
          size={room === "large" ? 15 : 13}
          color={theme.accent}
          weight="bold"
          maxFontSizeMultiplier={1.2}
          style={{ textAlign: "center" }}
        >
          {waitingChest(data, p)
            ? t("chest.waiting")
            : t("journey.of", { stage: p.unlocked, total: JOURNEY_SIZE })}
        </Txt>
      </View>
      <Button
        title={t("journey.continue")}
        trailing="arrow-right"
        variant="coral"
        compact={room === "small"}
        style={{
          minHeight: 48,
          minWidth: 230,
          justifyContent: "center",
        }}
        onPress={() => router.push("/journey")}
      />
    </View>
  );
}
