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
export function HomeTopBar() {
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
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Image
          source={require("../../../assets/images/brand-mark.png")}
          accessible={false}
          accessibilityIgnoresInvertColors
          style={{ width: 32, height: 32, borderRadius: 9 }}
        />
        <Txt
          size={isRightToLeft(language) ? 19 : 23}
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
      <Tap
        label={`${t("player.open")}. ${name}, ${level}, ${xp}`}
        onPress={() => router.push("/profile")}
        style={{
          borderRadius: 24,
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
            gap: 14,
            paddingHorizontal: 14,
            paddingVertical: 13,
            borderRadius: 24,
            borderWidth: 2,
            borderColor: theme.dark ? "#A893FF" : "#4B2FC0",
          }}
        >
          <View
            style={{ padding: 3, borderRadius: 40, backgroundColor: "#FFD23F" }}
          >
            <Avatar variant={data.profile.avatar} size={56} />
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 7 }}>
            <Txt
              size={21}
              face="display"
              weight="bold"
              color="#FFFFFF"
              numberOfLines={2}
            >
              {t("player.hello")}, {name}
            </Txt>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 6,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 5,
                  paddingHorizontal: 11,
                  paddingVertical: 3,
                  borderRadius: 999,
                  backgroundColor: "#FFD23F",
                }}
              >
                <Icon name="star" size={13} color="#4A2C00" />
                <Txt size={14} weight="heavy" color="#4A2C00">
                  {level}
                </Txt>
              </View>
              <Txt size={14} weight="bold" color="#FFFFFF" tabular>
                {xp}
              </Txt>
            </View>
            <View
              style={{
                height: 10,
                borderRadius: 6,
                overflow: "hidden",
                backgroundColor: "rgba(20,8,80,0.45)",
              }}
            >
              <View
                style={{
                  height: 10,
                  borderRadius: 6,
                  backgroundColor: "#FFD23F",
                  width: `${p.levelPercent}%`,
                }}
              />
            </View>
          </View>
        </LinearGradient>
      </Tap>
    </View>
  );
}
