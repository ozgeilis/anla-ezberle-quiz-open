import { LanguagePreviewNotice } from "../localization/LanguageSettings";
import {
  LanguageProvider,
  useLanguage,
} from "../localization/LanguageProvider";
import { ReminderProvider } from "../features/reminders/ReminderProvider";
import { PushProvider } from "../features/notifications/PushProvider";
import { SoundProvider } from "../features/audio/SoundProvider";
import { ProgressOwner } from "../features/online/ProgressOwner";
import { SoloSync } from "../features/ranking/SoloSync";
import { GameAudioEvents } from "../features/audio/GameAudioEvents";
import { AchievementProvider } from "../features/achievements/AchievementProvider";
import { RewardBanner } from "../features/achievements/RewardBanner";
import { SocialIdentityProvider } from "../features/online/SocialIdentityProvider";
import { InboxProvider } from "../features/online/InboxProvider";
import { InboxBanner } from "../features/online/InboxBanner";
import { OnlineProvider } from "../features/online/OnlineProvider";
import React, { useCallback, useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { fontAssets } from "../branding/font-assets";
import { GameProvider, useGameDisplay } from "../storage/GameProvider";
import { DuelProvider } from "../storage/DuelProvider";
import { colors as c, homePalette, useTheme } from "../theme/tokens";
import { StorageNotice } from "../components/ui";

import * as SplashScreen from "expo-splash-screen";
import { StudioIntro } from "../branding/StudioIntro";
import { AdProvider } from "../features/ads/AdProvider";
import { RoundCounter } from "../features/ads/RoundCounter";

if (Platform.OS !== "web")
  void SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** Carries the tab bar's colour down behind the system home indicator. */
function TabInset() {
  const { bottom } = useSafeAreaInsets();
  const theme = useTheme();
  if ((useSegments() as string[])[0] !== "(tabs)" || !bottom) return null;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        bottom: 0,
        width: "100%",
        maxWidth: SHELL_WIDTH,
        alignSelf: "center",
        height: bottom,
        backgroundColor: homePalette(theme.dark).nav,
      }}
    />
  );
}
/** Wide enough to fill the largest tablet held upright. */
const SHELL_WIDTH = 1040;
function AppShell({
  fontsReady,
  introDone,
  finishIntro,
}: {
  fontsReady: boolean;
  introDone: boolean;
  finishIntro: () => void;
}) {
  const { ready } = useGameDisplay();
  const { ready: languageReady } = useLanguage();
  const theme = useTheme();
  // Bilgi Meclisi paints to every edge, also on a television.
  const stage = (useSegments() as string[])[0] === "meclis";
  useEffect(() => {
    if (
      fontsReady &&
      ready &&
      languageReady &&
      introDone &&
      Platform.OS !== "web"
    )
      void SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady, ready, languageReady, introDone]);
  // Load fonts and local progress behind the same Studio view. No second brand
  // interstitial and no blank game shell; failed storage reads expose retry UI.
  if (!introDone || !fontsReady || !ready || !languageReady)
    return <StudioIntro onDone={finishIntro} />;
  return (
    <AdProvider>
      <View
        style={{ flex: 1, backgroundColor: theme.dark ? c.navy : c.canvas }}
      >
        <SafeAreaView
          edges={stage ? [] : ["top", "right", "bottom", "left"]}
          style={{
            flex: 1,
            width: "100%",
            maxWidth: stage ? undefined : SHELL_WIDTH,
            alignSelf: "center",
            backgroundColor: theme.background,
            boxShadow: "0px 0px 40px rgba(5,44,39,0.08)",
          }}
        >
          <StatusBar style={theme.dark || stage ? "light" : "dark"} />
          <LanguagePreviewNotice />
          <StorageNotice />
          {!stage && <InboxBanner />}
          {!stage && <RewardBanner />}
          <GameAudioEvents />
          <ProgressOwner />
          <SoloSync />
          <RoundCounter />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "none",
              contentStyle: { backgroundColor: theme.background },
            }}
          />
        </SafeAreaView>
        <TabInset />
      </View>
    </AdProvider>
  );
}
function AdultProviders({ children }: React.PropsWithChildren) {
  return (
    <OnlineProvider>
      <PushProvider>
        <InboxProvider>
          <SocialIdentityProvider>
            <AchievementProvider>
              <ReminderProvider>
                <DuelProvider>{children}</DuelProvider>
              </ReminderProvider>
            </AchievementProvider>
          </SocialIdentityProvider>
        </InboxProvider>
      </PushProvider>
    </OnlineProvider>
  );
}
// Child learning is deferred from this store release. Its source/history remain
// intact, but no child provider, screen or catalogue enters the app import graph.
function AudienceShell(props: Parameters<typeof AppShell>[0]) {
  const { ready } = useGameDisplay();
  const { ready: languageReady } = useLanguage();
  if (!ready || !languageReady || !props.fontsReady || !props.introDone)
    return <StudioIntro onDone={props.finishIntro} />;
  return (
    <AdultProviders>
      <AppShell {...props} />
    </AdultProviders>
  );
}
export default function RootLayout() {
  const [introDone, setIntroDone] = useState(false);
  const finishIntro = useCallback(() => setIntroDone(true), []);
  const [loaded, error] = useFonts(fontAssets);
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <GameProvider>
          <SoundProvider>
            <AudienceShell
              fontsReady={loaded || !!error}
              introDone={introDone}
              finishIntro={finishIntro}
            />
          </SoundProvider>
        </GameProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
