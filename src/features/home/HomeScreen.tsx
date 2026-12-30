import React, { useEffect, useState } from "react";
import { ScrollView } from "react-native";
import { Button, Dialog, Txt } from "../../components/ui";
import { dateKey } from "../../domain/game/engine";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { premiumPalette, useTheme } from "../../theme/tokens";
import { AdBanner } from "../ads/AdBanner";
import { NotificationPermission } from "../reminders/NotificationPermission";
import { HomeFacts } from "./HomeFacts";
import { HomeJourney } from "./HomeJourney";
import { HomeQuests } from "./HomeQuests";
import { HomeTopBar } from "./HomeTopBar";
import { HomeWays } from "./HomeWays";
import { homeSize } from "./size";

/** The name line needs this height; a banner fits only on tall phones. */
const NAME_FROM = 600,
  BANNER_FROM = 740;
/**
 * Everything on one screen: the journey fills what the fixed rows leave over.
 * It only scrolls when the phone's own text size makes the rows outgrow it.
 */
export function HomeScreen() {
  const { t } = useLanguage(),
    { data } = useGameLibrary(),
    theme = useTheme();
  const [help, setHelp] = useState(false),
    [height, setHeight] = useState(0),
    [today, setToday] = useState(() => dateKey());
  useEffect(() => {
    const tick = setInterval(() => setToday(dateKey()), 30_000);
    return () => clearInterval(tick);
  }, []);
  const room = homeSize(height);
  return (
    <>
      <ScrollView
        testID="compact-home"
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        alwaysBounceVertical={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, backgroundColor: premiumPalette(theme.dark).canvas }}
        contentContainerStyle={{
          flexGrow: 1,
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
          paddingHorizontal: 16,
          paddingTop: room === "small" ? 2 : 8,
          paddingBottom: room === "small" ? 4 : 8,
          gap: { small: 5, medium: 7, large: 10 }[room],
        }}
      >
        {height > 0 && (
          <>
            <HomeTopBar tight={height < NAME_FROM} />
            <HomeJourney room={room} />
            <HomeQuests today={today} room={room} />
            <HomeWays
              room={room}
              daily={data.games.find((g) => g.dailyKey === today)}
            />
            <HomeFacts
              room={room}
              last={data.games.at(-1)}
              onHelp={() => setHelp(true)}
            />
            {!help && height >= BANNER_FROM && <AdBanner />}
          </>
        )}
      </ScrollView>
      <NotificationPermission />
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
