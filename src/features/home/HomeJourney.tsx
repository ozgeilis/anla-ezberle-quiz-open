import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { Button, Txt } from "../../components/ui";
import { JOURNEY_SIZE } from "../../domain/journey/catalog";
import { waitingChest } from "../../domain/journey/chests";
import { journeyProgress } from "../../domain/journey/progress";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import type { HomeSize } from "./size";
import { JourneyArt } from "../journey/JourneyArt";

/** The heart of Home: it takes whatever height the other rows leave. */
export function HomeJourney({ room }: { room: HomeSize }) {
  const { data } = useGameLibrary(),
    { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter();
  // With height to spare the picture gets the full width under the words.
  const [stacked, setStacked] = useState(false);
  const small = room === "small";
  const tight = room !== "large";
  const p = useMemo(() => journeyProgress(data.games), [data.games]);
  return (
    <View
      testID="journey-summary"
      onLayout={(e) => setStacked(e.nativeEvent.layout.height >= 270)}
      style={{ flex: 1, gap: 6 }}
    >
      <View
        style={{
          flex: 1,
          minHeight: small ? 44 : 72,
          flexDirection: stacked ? "column" : "row",
          alignItems: stacked ? "stretch" : "center",
          gap: 8,
        }}
      >
        <View
          style={{
            flex: stacked ? undefined : 1,
            minWidth: 0,
            gap: small ? 1 : 4,
          }}
        >
          <Txt
            size={{ small: 15, medium: 20, large: 22 }[room]}
            face="display"
            weight="bold"
            maxFontSizeMultiplier={1.2}
            accessibilityRole="header"
          >
            {t(p.completed ? "journey.hero" : "journey.begin")}
          </Txt>
          <Txt
            size={tight ? 13 : 15}
            color={theme.accent}
            weight="bold"
            maxFontSizeMultiplier={1.2}
          >
            {waitingChest(data, p)
              ? t("chest.waiting")
              : t("journey.of", { stage: p.unlocked, total: JOURNEY_SIZE })}
          </Txt>
        </View>
        {/* Laid over its box, so the picture never asks for height itself. */}
        <View style={{ flex: 1.2, alignSelf: "stretch" }}>
          <JourneyArt
            style={{ position: "absolute", width: "100%", height: "100%" }}
          />
        </View>
      </View>
      <Button
        title={t("journey.continue")}
        trailing="arrow-right"
        variant="coral"
        style={{
          minHeight: { small: 48, medium: 56, large: 62 }[room],
          justifyContent: "center",
        }}
        onPress={() => router.push("/journey")}
      />
    </View>
  );
}
