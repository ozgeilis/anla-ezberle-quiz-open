import { useLanguage } from "../../localization/LanguageProvider";
import {
  languageNames,
  LanguageSettings,
} from "../../localization/LanguageSettings";
import React, { useState } from "react";
import Constants from "expo-constants";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Linking, View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { Feedback, FeedbackDialog } from "../../components/ui/FeedbackDialog";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { getLevelProgress } from "../../domain/scoring/levels";
import { progress } from "../../domain/scoring/progress";
import { useOnlineAuth } from "../online/OnlineProvider";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { SoundSettings } from "../audio/SoundSettings";
import { AdPrivacySettings } from "../ads/AdPrivacySettings";
import { NotificationSettings } from "../notifications/NotificationSettings";
import { ProfileAchievements } from "../achievements/ProfileAchievements";
import { brand } from "../../branding/identity";
import { SettingRow, SettingsFrame, SettingsGroup } from "./SettingsLayout";
import { useSound } from "../audio/SoundProvider";
import { visibleDisplayName, visibleHandle } from "../profile/identity-display";
import { ProfileSettings } from "./ProfileSettings";
import { AccountSettings } from "./AccountSettings";
import { ThemeSettings } from "./ThemeSettings";

export const settingSections = {
  profile: {
    title: "Profil",
    subtitle: "Profilini ve avatarını düzenle",
    icon: "user",
  },
  language: {
    title: "Dil / Language",
    subtitle: "Uygulamanın dilini seç",
    icon: "globe",
  },
  sound: {
    title: "Ses",
    subtitle: "Ses efektlerini ayarla",
    icon: "volume-2",
  },
  theme: {
    title: "Tema",
    subtitle: "Açık, koyu veya sistem temasını seç",
    icon: "sun",
  },
  account: {
    title: "Hesap",
    subtitle: "Giriş, hesap güvenliği ve hesap silme",
    icon: "shield",
  },
  notifications: {
    title: "Bildirimler",
    subtitle: "Bildirim tercihlerini yönet",
    icon: "bell",
  },
  privacy: {
    title: "Gizlilik",
    subtitle: "Gizlilik politikası ve veri tercihleri",
    icon: "lock",
  },
  help: {
    title: "Yardım",
    subtitle: "Destek ve uygulama hakkında",
    icon: "help-circle",
  },
} as const;
export type SettingSection = keyof typeof settingSections;
export function SettingsScreen({ section }: { section?: string }) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const { session } = useOnlineAuth();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const selected = section ?? (edit === "avatar" ? "profile" : undefined);
  return (
    <>
      <SettingsContent
        key={`${session?.user.id ?? "guest"}:${selected ?? "menu"}`}
        section={selected}
        setFeedback={setFeedback}
      />
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </>
  );
}
function SettingsContent({
  section,
  setFeedback,
}: {
  section?: string;
  setFeedback: React.Dispatch<React.SetStateAction<Feedback | null>>;
}) {
  const router = useRouter();
  const { t: translate, language, locale } = useLanguage();
  const sectionTitle = (value: SettingSection) =>
    value === "language"
      ? translate("language.title")
      : translate(`settings.${value}.title`);
  const { data } = useGame(),
    identity = usePlayerIdentity(),
    { session } = useOnlineAuth(),
    sound = useSound(),
    t = useTheme();
  const p = getLevelProgress(progress(data.games).xp);
  if (section === "theme")
    return (
      <SettingsFrame title={translate("settings.theme.title")}>
        <ThemeSettings />
      </SettingsFrame>
    );
  if (section === "language")
    return (
      <SettingsFrame title={translate("language.title")}>
        <LanguageSettings />
      </SettingsFrame>
    );
  if (section === "profile") return <ProfileSettings />;
  if (section === "notifications")
    return (
      <SettingsFrame title={translate("settings.notifications.heading")}>
        <NotificationSettings />
      </SettingsFrame>
    );
  if (section === "sound")
    return (
      <SettingsFrame title={translate("settings.sound.heading")}>
        <SoundSettings />
      </SettingsFrame>
    );
  const heading =
    section && section in settingSections
      ? sectionTitle(section as SettingSection)
      : translate("nav.settings");
  const handle = visibleHandle(identity.self?.profile.username);
  const version = translate("settings.version", {
    version: Constants.expoConfig?.version ?? "",
  });
  const navigate = (s: SettingSection) =>
    router.push({ pathname: "/settings/[section]", params: { section: s } });
  return (
    <SettingsFrame title={heading}>
      {!section && (
        <>
          <Tap
            label={translate("settings.profile.open")}
            onPress={() => navigate("profile")}
            style={{
              borderRadius: 24,
              boxShadow: "0px 8px 20px rgba(60,38,150,0.26)",
            }}
          >
            <LinearGradient
              colors={t.dark ? ["#5A3BD6", "#2E1F86"] : ["#7B55F5", "#4A2CC4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                padding: 16,
                borderRadius: 24,
              }}
            >
              <View
                style={{
                  padding: 3,
                  borderRadius: 40,
                  backgroundColor: "#FFD23F",
                }}
              >
                <Avatar variant={data.profile.avatar} size={60} />
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                <Txt
                  size={20}
                  face="display"
                  weight="bold"
                  color="#FFFFFF"
                  numberOfLines={1}
                >
                  {visibleDisplayName(
                    identity.displayName,
                    translate("social.player"),
                  )}
                </Txt>
                {handle && (
                  <Txt
                    size={14}
                    weight="semibold"
                    color="#E4DCFF"
                    numberOfLines={1}
                  >
                    {handle}
                  </Txt>
                )}
                <Txt size={14} weight="semibold" color="#FFD23F" tabular>
                  {translate("player.level", { level: p.level })} ·{" "}
                  {progress(data.games).xp.toLocaleString(locale)} XP
                </Txt>
              </View>
              <Icon name="chevron-right" size={22} color="#FFFFFF" />
            </LinearGradient>
          </Tap>
          <SettingsGroup
            title={translate("settings.group.account")}
            testID="settings-group-account"
          >
            <SettingRow
              icon="shield"
              color="blue"
              title={sectionTitle("account")}
              value={translate(
                session ? "settings.value.signedIn" : "settings.value.guest",
              )}
              onPress={() => navigate("account")}
            />
            <SettingRow
              icon="users"
              color="violet"
              title={translate("players.friends")}
              onPress={() => router.push("/online/players")}
            />
          </SettingsGroup>
          <SettingsGroup
            title={translate("settings.group.app")}
            testID="settings-group-app"
          >
            <SettingRow
              icon="globe"
              color="blue"
              title={sectionTitle("language")}
              value={languageNames[language]}
              onPress={() => navigate("language")}
            />
            <SettingRow
              icon="moon"
              color="slate"
              title={sectionTitle("theme")}
              value={translate(`appearance.${data.profile.theme}`)}
              onPress={() => navigate("theme")}
            />
            <SettingRow
              icon="volume-2"
              color="pink"
              title={sectionTitle("sound")}
              value={translate(
                sound.preferences.effectsEnabled ||
                  sound.preferences.musicEnabled
                  ? "settings.value.on"
                  : "settings.value.off",
              )}
              onPress={() => navigate("sound")}
            />
            <SettingRow
              icon="bell"
              color="coral"
              title={sectionTitle("notifications")}
              onPress={() => navigate("notifications")}
            />
          </SettingsGroup>
          <SettingsGroup
            title={translate("settings.group.support")}
            testID="settings-group-support"
          >
            <SettingRow
              icon="lock"
              color="green"
              title={sectionTitle("privacy")}
              onPress={() => navigate("privacy")}
            />
            <SettingRow
              icon="help-circle"
              color="gold"
              title={sectionTitle("help")}
              onPress={() => navigate("help")}
            />
          </SettingsGroup>
          <Txt size={13} color={t.muted} style={{ textAlign: "center" }}>
            {version}
          </Txt>
        </>
      )}
      {section === "account" && <AccountSettings setFeedback={setFeedback} />}
      {section === "privacy" && (
        <>
          <AdPrivacySettings />
          <ProfileAchievements />
          <SettingsGroup
            title={translate("settings.data.title")}
            footer={translate("settings.data.body")}
          >
            <SettingRow
              icon="file-text"
              color="green"
              title={translate("settings.privacy.open")}
              onPress={() => router.push("/privacy")}
            />
            <SettingRow
              icon="eye"
              color="blue"
              title={translate("settings.visibility")}
              onPress={() => navigate("profile")}
            />
          </SettingsGroup>
        </>
      )}
      {section === "help" && (
        <>
          <SettingsGroup title={translate("home.help")} testID="how-to-play">
            <View style={{ padding: 16, gap: 10 }}>
              <Txt>{translate("home.help.rules")}</Txt>
              <Txt>{translate("home.help.xp")}</Txt>
              <Txt>{translate("home.help.review")}</Txt>
            </View>
          </SettingsGroup>
          <View style={{ alignItems: "center", gap: 10, paddingVertical: 12 }}>
            <Image
              source={require("../../../assets/images/brand-mark.png")}
              accessible={false}
              accessibilityIgnoresInvertColors
              style={{ width: 84, height: 84, borderRadius: 22 }}
            />
            <Txt
              size={22}
              face="display"
              weight="bold"
              accessibilityRole="header"
              style={{ textAlign: "center" }}
            >
              {translate("app.title")}
            </Txt>
            <Txt size={14} color={t.muted} style={{ textAlign: "center" }}>
              {brand.developer} · {version}
            </Txt>
          </View>
          <SettingsGroup
            title={translate("settings.support")}
            footer={translate("settings.help.body")}
          >
            <SettingRow
              icon="mail"
              color="teal"
              title="kovynelstudio@gmail.com"
              onPress={() =>
                void Linking.openURL("mailto:kovynelstudio@gmail.com").catch(
                  () =>
                    setFeedback({
                      tone: "information",
                      title: translate("settings.support"),
                      message: translate("settings.support.email"),
                    }),
                )
              }
            />
          </SettingsGroup>
        </>
      )}
      {section && !(section in settingSections) && (
        <>
          <Txt>{translate("settings.missing")}</Txt>
          <Button
            title={translate("settings.return")}
            onPress={() => router.replace("/settings")}
          />
        </>
      )}
    </SettingsFrame>
  );
}
