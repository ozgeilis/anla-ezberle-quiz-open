import React, { useEffect, useState } from "react";
import { ScrollView, useWindowDimensions } from "react-native";
import { dateKey } from "../../domain/game/engine";
import { useGameLibrary } from "../../storage/GameProvider";
import { premiumPalette, useTheme } from "../../theme/tokens";
import { NotificationPermission } from "../reminders/NotificationPermission";
import { HomeJourney } from "./HomeJourney";
import { HomeQuests } from "./HomeQuests";
import { HomeTopBar } from "./HomeTopBar";
import { HomeWays } from "./HomeWays";
import { homeSize } from "./size";

/** The line with the app name needs this height. */
const NAME_FROM = 600;
/**
 * Everything on one screen: the journey takes what the fixed rows leave over.
 * It only scrolls when the phone's own text size makes the rows outgrow it.
 */
export function HomeScreen() {
  const { data } = useGameLibrary(),
    theme = useTheme();
  const [height, setHeight] = useState(0),
    [today, setToday] = useState(() => dateKey());
  useEffect(() => {
    const tick = setInterval(() => setToday(dateKey()), 30_000);
    return () => clearInterval(tick);
  }, []);
  const room = homeSize(height),
    wide = useWindowDimensions().width >= 360;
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
          paddingHorizontal: room === "large" && wide ? 20 : 16,
          paddingTop: room === "small" ? 2 : 8,
          paddingBottom: { small: 6, medium: 12, large: 18 }[room],
          gap: { small: 9, medium: 13, large: 20 }[room],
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
          </>
        )}
      </ScrollView>
      <NotificationPermission />
    </>
  );
}
