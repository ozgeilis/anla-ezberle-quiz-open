import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { JOURNEY_SIZE } from "../../domain/journey/catalog";
import { waitingChest } from "../../domain/journey/chests";
import { journeyProgress } from "../../domain/journey/progress";
import { chapterOf } from "../../domain/journey/trail";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { HomeMap } from "./HomeMap";
import type { HomeSize } from "./size";

/** The heart of Home: it takes whatever height the other rows leave. */
export function HomeJourney({ room }: { room: HomeSize }) {
  const { data } = useGameLibrary(),
    { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const tight = room !== "large";
  const p = useMemo(() => journeyProgress(data.games), [data.games]);
  const chest = waitingChest(data, p) !== null;
  const region = t(`journey.chapter.${chapterOf(p.unlocked) as 1}`);
  const line = chest
    ? t("chest.waiting")
    : t("journey.of", { stage: p.unlocked, total: JOURNEY_SIZE });
  const open = () => router.push("/journey");
  return (
    <View testID="journey-summary" style={{ flex: 1, gap: tight ? 7 : 10 }}>
      <View
        style={{
          flex: 1,
          minHeight: room === "small" ? 96 : 130,
          borderRadius: 24,
          boxShadow: theme.dark
            ? "0px 6px 16px rgba(0,0,0,0.35)"
            : "0px 6px 16px rgba(40,60,110,0.2)",
        }}
      >
        <Tap
          fill
          label={`${region}, ${line}`}
          onPress={open}
          style={{
            flex: 1,
            borderRadius: 24,
            overflow: "hidden",
            borderWidth: 3,
            borderColor: "#FFFFFF",
            backgroundColor: "#7CC957",
          }}
        >
          <View
            onLayout={({ nativeEvent: { layout } }) =>
              setBox({ width: layout.width, height: layout.height })
            }
            style={{ flex: 1 }}
          >
            {box.width > 0 && (
              <HomeMap
                width={box.width}
                height={box.height}
                data={data}
                progress={p}
              />
            )}
            {/* A row puts the sign on the reading side in every language. */}
            <View style={{ flexDirection: "row", padding: 8 }}>
              <View
                style={{
                  maxWidth: "80%",
                  paddingHorizontal: 12,
                  paddingVertical: tight ? 4 : 6,
                  borderRadius: 16,
                  backgroundColor: "#1B2054",
                }}
              >
                <Txt
                  size={tight ? 15 : 18}
                  face="display"
                  weight="bold"
                  color="#FFFFFF"
                  maxFontSizeMultiplier={1.2}
                  numberOfLines={1}
                  accessibilityRole="header"
                >
                  {region}
                </Txt>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
                >
                  {chest && <Icon name="gift" size={13} color="#FFD23F" />}
                  <Txt
                    size={tight ? 12 : 14}
                    weight="bold"
                    color="#FFD23F"
                    maxFontSizeMultiplier={1.2}
                    numberOfLines={1}
                    style={{ flexShrink: 1 }}
                  >
                    {line}
                  </Txt>
                </View>
              </View>
            </View>
          </View>
        </Tap>
      </View>
      <Button
        title={t("journey.continue")}
        trailing="arrow-right"
        variant="coral"
        style={{
          minHeight: { small: 48, medium: 56, large: 62 }[room],
          justifyContent: "center",
        }}
        onPress={open}
      />
    </View>
  );
}
