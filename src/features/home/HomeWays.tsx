import { useRouter } from "expo-router";
import React from "react";
import { useWindowDimensions, View } from "react-native";
import { stats, type GameRecord } from "../../domain/game/engine";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { meclisAnswers } from "../../theme/meclis";
import { RamadanCard, useRamadanDay } from "../ramadan/Card";
import type { HomeSize } from "./size";
import { HomeTile } from "./HomeTile";

/** Playing with others and the quiz of the day. */
export function HomeWays({
  daily,
  room,
}: {
  daily: GameRecord | undefined;
  room: HomeSize;
}) {
  const { t } = useLanguage(),
    { start } = useGameLibrary(),
    router = useRouter();
  const day = useRamadanDay(),
    wide = useWindowDimensions().width >= 360;
  const dot = { small: 9, medium: 11, large: 14 }[room];
  return (
    <View
      style={{ flexDirection: "row", gap: room === "large" && wide ? 12 : 8 }}
    >
      <HomeTile
        testID="meclis-card"
        room={room}
        crowded={day >= 0}
        tone="blue"
        title={t("meclis.title")}
        label={`${t("meclis.title")}. ${t("meclis.tagline")}`}
        art={
          <View
            aria-hidden
            style={{
              width: dot * 2 + 3,
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 3,
            }}
          >
            {meclisAnswers.map((look) => (
              <View
                key={look.shape}
                style={{
                  width: dot,
                  height: dot,
                  borderRadius: 3.5,
                  backgroundColor: look.fill,
                }}
              />
            ))}
          </View>
        }
        onPress={() => router.push("/meclis")}
      />
      <HomeTile
        testID="home-card-daily"
        room={room}
        crowded={day >= 0}
        tone="gold"
        icon={daily ? "check" : "calendar"}
        title={t("home.daily")}
        note={daily && String(stats(daily).score)}
        label={daily ? t("home.daily.review") : t("home.daily.label")}
        onPress={() => {
          if (daily)
            router.push({
              pathname: "/ranking",
              params: { section: "personal" },
            });
          else if (start("daily")) router.push("/quiz");
        }}
      />
      <HomeTile
        testID="home-card-social"
        room={room}
        crowded={day >= 0}
        tone="teal"
        icon="users"
        title={t("home.social")}
        label={t("home.social")}
        onPress={() => router.push("/live")}
      />
      {day >= 0 && <RamadanCard room={room} day={day} />}
    </View>
  );
}
