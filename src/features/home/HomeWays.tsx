import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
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
  const day = useRamadanDay();
  const tight = room !== "large";
  const dot = tight ? 12 : 15;
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      <HomeTile
        testID="meclis-card"
        room={room}
        crowded={day >= 0}
        tone="coral"
        title={t("meclis.title")}
        label={`${t("meclis.title")}. ${t("meclis.tagline")}`}
        art={
          <View
            aria-hidden
            style={{
              width: dot * 2 + 4,
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 4,
            }}
          >
            {meclisAnswers.map((look) => (
              <View
                key={look.shape}
                style={{
                  width: dot,
                  height: dot,
                  borderRadius: 5,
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
        color={daily ? "#0A8F5B" : "#C77700"}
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
        tone="violet"
        icon="users"
        color="#6A45E8"
        title={t("home.social")}
        label={t("home.social")}
        onPress={() => router.push("/live")}
      />
      {day >= 0 && <RamadanCard room={room} day={day} />}
    </View>
  );
}
