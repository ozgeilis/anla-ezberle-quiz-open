import { JourneySummary } from "../journey/JourneySummary";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useMemo, useState, useCallback } from "react";
import { ScrollView, View } from "react-native";
import { SettingsButton } from "../../components/ui/SettingsButton";
import { BackButton } from "../../components/ui/BackButton";
import { Txt } from "../../components/ui";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { useOnlineAuth } from "../online/OnlineProvider";
import { useFocusEffect } from "expo-router";
import { dateKey } from "../../domain/game/engine";
import { progress } from "../../domain/scoring/progress";
import { useGameLibrary } from "../../storage/GameProvider";
import { premiumPalette, useTheme } from "../../theme/tokens";
import { profileSummary } from "./summary";
import { PlayerIdentityCard } from "./PlayerIdentityCard";
import { PlayerStatsGrid } from "./PlayerStatsGrid";
import { BadgeShowcase } from "./BadgeShowcase";
import { FriendsPreview } from "./FriendsPreview";
export function ProfileScreen() {
  const { t: tr } = useLanguage();
  const { data } = useGameLibrary(),
    { displayName, self } = usePlayerIdentity(),
    { session } = useOnlineAuth(),
    t = useTheme();
  const p = useMemo(() => progress(data.games), [data.games]);
  // Recalculate calendar-dependent streak on a new day, without rescanning on
  // unrelated profile/avatar/settings renders.
  const [today, setToday] = useState(() => dateKey());
  useFocusEffect(
    useCallback(() => {
      setToday(dateKey());
      const timer = setInterval(() => setToday(dateKey()), 60000);
      return () => clearInterval(timer);
    }, []),
  );
  const summary = useMemo(
    () => profileSummary(data.games, new Date(`${today}T12:00:00+03:00`)),
    [data.games, today],
  );
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: premiumPalette(t.dark).canvas }}
      contentContainerStyle={{
        width: "100%",
        maxWidth: 760,
        alignSelf: "center",
        padding: 24,
        paddingBottom: 24,
        gap: 22,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <BackButton />
        <Txt
          size={28}
          face="display"
          weight="bold"
          accessibilityRole="header"
          numberOfLines={1}
          style={{ flex: 1 }}
        >
          {tr("profile.title")}
        </Txt>
        <SettingsButton />
      </View>
      <PlayerIdentityCard
        name={displayName}
        username={self?.profile.username}
        signedIn={!!session}
        avatar={data.profile.avatar}
        progress={p}
      />
      <PlayerStatsGrid summary={summary} />
      <JourneySummary />
      <BadgeShowcase />
      <FriendsPreview />
    </ScrollView>
  );
}
