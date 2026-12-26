import { HomeGames } from "./HomeGames";
import { MeclisCard } from "../meclis/MeclisCard";
import { HomeQuests } from "./HomeQuests";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useEffect, useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Button, Dialog, TextAction, Txt } from "../../components/ui";
import { useAchievements } from "../achievements/AchievementProvider";
import { dateKey, stats } from "../../domain/game/engine";
import { useGameLibrary } from "../../storage/GameProvider";
import { premiumPalette, useTheme } from "../../theme/tokens";
import { HomeActionCard } from "./HomeActionCard";
import { JourneySummary } from "../journey/JourneySummary";
import { HomeTopBar } from "./HomeTopBar";
import { AdBanner } from "../ads/AdBanner";

export function HomeScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { data, start } = useGameLibrary(),
    theme = useTheme(),
    { fontScale } = useWindowDimensions();
  const { badges } = useAchievements();
  const [help, setHelp] = useState(false),
    [today, setToday] = useState(() => dateKey());
  useEffect(() => {
    const tick = setInterval(() => setToday(dateKey()), 30_000);
    return () => clearInterval(tick);
  }, []);
  const daily = data.games.find((g) => g.dailyKey === today),
    last = data.games.at(-1);
  return (
    <>
      <ScrollView
        testID="compact-home"
        style={{ flex: 1, backgroundColor: premiumPalette(theme.dark).canvas }}
        contentContainerStyle={{
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
          paddingHorizontal: 24,
          paddingTop: 12,
          paddingBottom: 24,
          gap: 12,
        }}
      >
        <HomeTopBar />
        <JourneySummary hero />
        <Button
          title={t("journey.quick")}
          accessibilityLabel={t("home.play.label")}
          icon="play"
          variant="outline"
          onPress={() => {
            if (
              start("mixed", undefined, undefined, undefined, undefined, {
                quickPlay: true,
              })
            )
              router.push("/quiz");
          }}
        />
        <View style={{ gap: 22, marginTop: 10 }}>
          <MeclisCard />
          <View
            style={{
              flexDirection: fontScale > 1.3 ? "column" : "row",
              gap: 12,
            }}
          >
            <HomeActionCard
              id="daily"
              title={t("home.daily")}
              icon="calendar"
              description={
                daily
                  ? t("home.daily.completed", { score: stats(daily).score })
                  : undefined
              }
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
            <HomeActionCard
              id="social"
              title={t("home.social")}
              icon="users"
              label={t("home.social")}
              onPress={() => router.push("/live")}
            />
          </View>
          <HomeQuests today={today} />
          <HomeGames />
          <View style={{ gap: 8 }}>
            <Txt size={18} weight="semibold" accessibilityRole="header">
              {t("home.progress")}
            </Txt>
            <View
              style={{
                flexDirection: fontScale > 1.3 ? "column" : "row",
                gap: 12,
              }}
            >
              <HomeActionCard
                id="score"
                title={t("home.score")}
                icon="target"
                value={last ? String(stats(last).score) : "—"}
                label={t("home.score.label")}
                onPress={() =>
                  router.push({
                    pathname: "/ranking",
                    params: { section: "personal" },
                  })
                }
              />
              <HomeActionCard
                id="badges"
                title={t("nav.badges")}
                icon="award"
                value={`${badges.filter((b) => b.earned).length} / ${badges.length}`}
                label={t("home.badges.label")}
                onPress={() => router.push("/achievements")}
              />
            </View>
          </View>
          <TextAction title={t("home.help")} onPress={() => setHelp(true)} />
          {!help && <AdBanner />}
        </View>
      </ScrollView>
      <Dialog
        visible={help}
        title={t("home.help.title")}
        onClose={() => setHelp(false)}
      >
        <Txt>{t("home.help.rules")}</Txt>
        <Txt>{t("home.help.xp")}</Txt>
        <Txt size={13} color={theme.muted}>
          {t("home.help.review")}
        </Txt>
        <Button title={t("common.understood")} onPress={() => setHelp(false)} />
      </Dialog>
    </>
  );
}
