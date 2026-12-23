import { progress } from "../../domain/scoring/progress";
import React from "react";
import { Image, View } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Tap, Txt } from "../../components/ui";
import {
  NotificationsButton,
  SettingsButton,
} from "../../components/ui/SettingsButton";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { visibleDisplayName } from "../profile/identity-display";
export function HomeTopBar() {
  const router = useRouter(),
    { t } = useLanguage(),
    theme = useTheme();
  const { displayName } = usePlayerIdentity(),
    { data } = useGameLibrary();
  const p = progress(data.games);
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Image
          source={require("../../../assets/images/brand-mark.png")}
          accessible={false}
          accessibilityIgnoresInvertColors
          style={{ width: 32, height: 32, borderRadius: 9 }}
        />
        <Txt
          size={23}
          face="display"
          weight="semibold"
          accessibilityRole="header"
          style={{ flex: 1, minWidth: 0, letterSpacing: -0.6 }}
        >
          {t("app.title")}
        </Txt>
        <NotificationsButton />
        <SettingsButton />
      </View>
      <Tap
        label={t("player.open")}
        onPress={() => router.push("/profile")}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingVertical: 2,
          minHeight: 44,
        }}
      >
        <Avatar variant={data.profile.avatar} size={44} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt size={17} color={theme.text}>
            {t("player.hello")},{" "}
            <Txt size={17} weight="bold">
              {visibleDisplayName(displayName, t("social.player"))}
            </Txt>
            {"."}
          </Txt>
          <Txt size={12} color={theme.muted}>
            {t("player.level", { level: p.level })} · {p.levelXp} /{" "}
            {p.requiredXp} XP
          </Txt>
          <View
            style={{
              height: 5,
              marginTop: 5,
              borderRadius: 4,
              backgroundColor: theme.track,
            }}
          >
            <View
              style={{
                height: 5,
                borderRadius: 4,
                backgroundColor: theme.accent,
                width: `${p.levelPercent}%`,
              }}
            />
          </View>
        </View>
      </Tap>
    </View>
  );
}
