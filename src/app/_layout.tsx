import {
  ChildSafetyProvider,
  useChildSafety,
} from "../features/children/ChildSafetyProvider";
import { ChildrenScreen } from "../features/children/ChildrenScreen";
import { LanguagePreviewNotice } from "../localization/LanguageSettings";
import {
  LanguageProvider,
  useLanguage,
} from "../localization/LanguageProvider";
import { PushProvider } from "../features/notifications/PushProvider";
import { SoundProvider } from "../features/audio/SoundProvider";
import { GameAudioEvents } from "../features/audio/GameAudioEvents";
import { AchievementProvider } from "../features/achievements/AchievementProvider";
import { RewardBanner } from "../features/achievements/RewardBanner";
import { SocialIdentityProvider } from "../features/online/SocialIdentityProvider";
import { InboxProvider } from "../features/online/InboxProvider";
import { InboxBanner } from "../features/online/InboxBanner";
import { OnlineProvider } from "../features/online/OnlineProvider";
import React, { useCallback, useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Manrope_400Regular } from "@expo-google-fonts/manrope/400Regular";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_600SemiBold } from "@expo-google-fonts/manrope/600SemiBold";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { GameProvider, useGameDisplay } from "../storage/GameProvider";
import { DuelProvider } from "../storage/DuelProvider";
import { colors as c, useTheme } from "../theme/tokens";
import { StorageNotice } from "../components/ui";

import * as SplashScreen from "expo-splash-screen";
import { StudioIntro } from "../branding/StudioIntro";
import { AdProvider } from "../features/ads/AdProvider";

if (Platform.OS !== "web")
  void SplashScreen.preventAutoHideAsync().catch(() => undefined);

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
          style={{
            flex: 1,
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",
            backgroundColor: theme.background,
            boxShadow: "0px 0px 40px rgba(5,44,39,0.08)",
          }}
        >
          <StatusBar style={theme.dark ? "light" : "dark"} />
          <LanguagePreviewNotice />
          <StorageNotice />
          <InboxBanner />
          <RewardBanner />
          <GameAudioEvents />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "none",
              contentStyle: { backgroundColor: theme.background },
            }}
          />
        </SafeAreaView>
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
              <DuelProvider>{children}</DuelProvider>
            </AchievementProvider>
          </SocialIdentityProvider>
        </InboxProvider>
      </PushProvider>
    </OnlineProvider>
  );
}
function AudienceShell(props: Parameters<typeof AppShell>[0]) {
  const safety = useChildSafety();
  const { ready } = useGameDisplay();
  const { ready: languageReady } = useLanguage();
  useEffect(() => {
    if (
      safety.ready &&
      ready &&
      languageReady &&
      props.fontsReady &&
      props.introDone &&
      safety.active &&
      Platform.OS !== "web"
    )
      void SplashScreen.hideAsync().catch(() => undefined);
  }, [
    safety.ready,
    safety.active,
    ready,
    languageReady,
    props.fontsReady,
    props.introDone,
  ]);
  if (
    !safety.ready ||
    !ready ||
    !languageReady ||
    !props.fontsReady ||
    !props.introDone
  )
    return <StudioIntro onDone={props.finishIntro} />;
  if (safety.active)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F7F5E9" }}>
        <StatusBar style="dark" />
        <ChildrenScreen />
      </SafeAreaView>
    );
  return (
    <AdultProviders>
      <AppShell {...props} />
    </AdultProviders>
  );
}
export default function RootLayout() {
  const [introDone, setIntroDone] = useState(false);
  const finishIntro = useCallback(() => setIntroDone(true), []);
  const [loaded, error] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  return (
    <SafeAreaProvider>
      <ChildSafetyProvider>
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
      </ChildSafetyProvider>
    </SafeAreaProvider>
  );
}
