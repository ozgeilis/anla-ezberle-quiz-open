import { progress } from "../../domain/scoring/progress";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, View } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Icon, Tap, Txt } from "../../components/ui";
import {
  NotificationsButton,
  SettingsButton,
} from "../../components/ui/SettingsButton";
import { isRightToLeft } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { visibleDisplayName } from "../profile/identity-display";
/** Short phones drop the name line and keep both buttons beside the player. */
export function HomeTopBar({ tight }: { tight: boolean }) {
  const router = useRouter(),
    { t, locale, language } = useLanguage(),
    theme = useTheme();
  const { displayName } = usePlayerIdentity(),
    { data } = useGameLibrary();
  const p = progress(data.games);
  const n = (value: number) => value.toLocaleString(locale);
  const name = visibleDisplayName(displayName, t("social.player")),
    level = t("player.level", { level: p.level }),
    xp = p.atMax
      ? t("player.maxLevel")
      : `${n(p.levelXp)} / ${n(p.requiredXp)} XP`;
  const player = (
    <Tap
      label={`${t("player.open")}. ${name}, ${level}, ${xp}`}
      onPress={() => router.push("/profile")}
      style={{
        borderRadius: 18,
        boxShadow: "0px 6px 16px rgba(60,38,150,0.28)",
      }}
    >
      <LinearGradient
        colors={theme.dark ? ["#5A3BD6", "#2E1F86"] : ["#7450EE", "#4A2CC4"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 9,
          paddingVertical: tight ? 5 : 8,
          borderRadius: 18,
          borderWidth: 2,
          borderColor: theme.dark ? "#A893FF" : "#4B2FC0",
        }}
      >
        <View
          style={{ padding: 2, borderRadius: 40, backgroundColor: "#FFD23F" }}
        >
          <Avatar variant={data.profile.avatar} size={tight ? 34 : 42} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: tight ? 3 : 5 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Txt
              size={tight ? 14 : 17}
              face="display"
              weight="bold"
              color="#FFFFFF"
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={{ flex: 1 }}
            >
              {tight ? name : `${t("player.hello")}, ${name}`}
            </Txt>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: tight ? 6 : 8,
                paddingVertical: 1,
                borderRadius: 999,
                backgroundColor: "#FFD23F",
              }}
            >
              {!tight && <Icon name="star" size={11} color="#4A2C00" />}
              <Txt
                size={tight ? 11 : 12}
                weight="heavy"
                color="#4A2C00"
                maxFontSizeMultiplier={1.2}
              >
                {level}
              </Txt>
            </View>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={{
                flex: 1,
                height: 8,
                borderRadius: 6,
                overflow: "hidden",
                backgroundColor: "rgba(20,8,80,0.45)",
              }}
            >
              <View
                style={{
                  height: 8,
                  borderRadius: 6,
                  backgroundColor: "#FFD23F",
                  width: `${p.levelPercent}%`,
                }}
              />
            </View>
            <Txt
              size={11}
              weight="bold"
              color="#FFFFFF"
              tabular
              maxFontSizeMultiplier={1.2}
            >
              {xp}
            </Txt>
          </View>
        </View>
      </LinearGradient>
    </Tap>
  );
  if (tight)
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ flex: 1, minWidth: 0 }}>{player}</View>
        <NotificationsButton />
        <SettingsButton />
      </View>
    );
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Image
          source={require("../../../assets/images/brand-mark.png")}
          accessible={false}
          accessibilityIgnoresInvertColors
          style={{ width: 30, height: 30, borderRadius: 9 }}
        />
        <Txt
          size={isRightToLeft(language) ? 18 : 21}
          face="display"
          weight="semibold"
          accessibilityRole="header"
          style={{
            flex: 1,
            minWidth: 0,
            letterSpacing: isRightToLeft(language) ? 0 : -0.6,
          }}
        >
          {t("app.title")}
        </Txt>
        <NotificationsButton />
        <SettingsButton />
      </View>
      {player}
    </View>
  );
}
