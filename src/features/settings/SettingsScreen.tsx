import { useLanguage } from "../../localization/LanguageProvider";
import { LanguageSettings } from "../../localization/LanguageSettings";
import React, { useState } from "react";
import { Linking, View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Card, Icon, Tap, Txt } from "../../components/ui";
import { Feedback, FeedbackDialog } from "../../components/ui/FeedbackDialog";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { progress } from "../../domain/scoring/progress";
import { useOnlineAuth } from "../online/OnlineProvider";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { PersonalizationDialog } from "../profile/Personalization";
import { SoundSettings } from "../audio/SoundSettings";
import { AdPrivacySettings } from "../ads/AdPrivacySettings";
import { NotificationSettings } from "../notifications/NotificationSettings";
import { ProfileAchievements } from "../achievements/ProfileAchievements";
import { brand } from "../../branding/identity";
import { SettingRow, SettingsFrame, SettingsGroup } from "./SettingsLayout";
import { useSound } from "../audio/SoundProvider";
import { visibleDisplayName } from "../profile/identity-display";
import { ProfileSettings } from "./ProfileSettings";
import { AccountSettings } from "./AccountSettings";
export { SettingRow, SettingsFrame, SettingsGroup } from "./SettingsLayout";

export const settingSections = {
  profile: {
    title: "Profil",
    subtitle: "Profilini ve avatarını düzenle",
    icon: "user",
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
  const { t: translate } = useLanguage();
  const sectionText = (value: SettingSection) => ({
    ...settingSections[value],
    title: translate(`settings.${value}.title`),
    subtitle: translate(`settings.${value}.subtitle`),
  });
  const { data } = useGame(),
    identity = usePlayerIdentity(),
    { session } = useOnlineAuth(),
    sound = useSound(),
    t = useTheme();
  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/settings");
  const p = progress(data.games);
  if (section === "theme")
    return (
      <PersonalizationDialog
        kind="appearance"
        presentation="screen"
        onClose={back}
      />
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
      ? sectionText(section as SettingSection).title
      : translate("nav.settings");
  const navigate = (s: SettingSection) =>
    router.push({ pathname: "/settings/[section]", params: { section: s } });
  return (
    <SettingsFrame title={heading}>
      {!section && (
        <>
          <SettingsGroup
            title={translate("settings.group.account")}
            testID="settings-group-account"
          >
            <Tap
              label={translate("settings.profile.open")}
              onPress={() => navigate("profile")}
              style={{
                minHeight: 64,
                paddingHorizontal: 12,
                paddingVertical: 10,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <Avatar variant={data.profile.avatar} size={40} />
              <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
                <Txt size={16} weight="semibold" numberOfLines={1}>
                  {visibleDisplayName(
                    identity.displayName,
                    translate("social.player"),
                  )}
                </Txt>
                <Txt size={13} color={t.muted} tabular>
                  {translate("player.level", { level: p.level })} · {p.xp} XP
                </Txt>
              </View>
              <Icon name="chevron-right" size={18} color={t.muted} />
            </Tap>
            <SettingRow
              icon="shield"
              title={sectionText("account").title}
              value={translate(
                session ? "settings.value.signedIn" : "settings.value.guest",
              )}
              onPress={() => navigate("account")}
            />
          </SettingsGroup>
          <SettingsGroup
            title={translate("settings.group.app")}
            testID="settings-group-app"
          >
            <LanguageSettings />
            <SettingRow
              icon="sun"
              title={sectionText("theme").title}
              value={translate(`appearance.${data.profile.theme}`)}
              onPress={() => navigate("theme")}
            />
            <SettingRow
              icon="volume-2"
              title={sectionText("sound").title}
              value={translate(
                sound.preferences.effectsEnabled
                  ? "settings.value.on"
                  : "settings.value.off",
              )}
              onPress={() => navigate("sound")}
            />
            <SettingRow
              icon="bell"
              title={sectionText("notifications").title}
              onPress={() => navigate("notifications")}
            />
          </SettingsGroup>
          <SettingsGroup
            title={translate("settings.group.privacy")}
            testID="settings-group-privacy"
          >
            <SettingRow
              {...sectionText("privacy")}
              onPress={() => navigate("privacy")}
            />
          </SettingsGroup>
          <SettingsGroup
            title={translate("settings.group.support")}
            testID="settings-group-support"
          >
            <SettingRow
              {...sectionText("help")}
              onPress={() => navigate("help")}
            />
          </SettingsGroup>
        </>
      )}
      {section === "account" && <AccountSettings setFeedback={setFeedback} />}
      {section === "privacy" && (
        <>
          <AdPrivacySettings />
          <ProfileAchievements editable />
          <Card style={{ gap: 12 }}>
            <Txt weight="semibold" accessibilityRole="header">
              {translate("settings.data.title")}
            </Txt>
            <Txt size={14} color={t.muted}>
              {translate("settings.data.body")}
            </Txt>
            <Button
              title={translate("settings.privacy.open")}
              variant="outline"
              onPress={() => router.push("/privacy")}
            />
            <Button
              title={translate("settings.visibility")}
              variant="outline"
              onPress={() => navigate("profile")}
            />
          </Card>
        </>
      )}
      {section === "help" && (
        <Card style={{ gap: 12 }}>
          <Txt size={18} weight="semibold" accessibilityRole="header">
            {translate("app.title")}
          </Txt>
          <Txt size={13} color={t.muted}>
            {brand.developer} · {translate("settings.help.legacy")}
          </Txt>
          <Txt>{translate("settings.help.body")}</Txt>
          <Button
            title="kovynelstudio@gmail.com"
            icon="mail"
            variant="outline"
            onPress={() =>
              void Linking.openURL("mailto:kovynelstudio@gmail.com").catch(() =>
                setFeedback({
                  tone: "information",
                  title: translate("settings.support"),
                  message: translate("settings.support.email"),
                }),
              )
            }
          />
        </Card>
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
