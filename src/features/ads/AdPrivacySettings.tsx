import { useLanguage } from "../../localization/LanguageProvider";
import { presentAdPrivacyText } from "../../localization/ad-privacy-presentation";
import React from "react";
import { Platform } from "react-native";
import { SettingRow, SettingsGroup } from "../settings/SettingsLayout";
import { useAds } from "./AdProvider";
import { adConfig } from "./adConfig";

export function AdPrivacySettings() {
  const { t, language } = useLanguage();
  const ads = useAds();
  if (!ads.enabled) return null;
  const status = ads.busy
    ? t("ads.privacy.checking")
    : presentAdPrivacyText(language, ads.error) ||
      (ads.ready ? t("ads.privacy.ready") : t("ads.privacy.notReady"));
  return (
    <SettingsGroup
      title={t("ads.privacy.title")}
      footer={[
        t(adConfig.mode === "live" ? "ads.privacy.live" : "ads.privacy.test"),
        t("ads.privacy.placement"),
        t("ads.privacy.data"),
        Platform.OS === "ios" ? t("ads.privacy.att") : "",
        t("ads.privacy.revoke"),
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <SettingRow
        icon="sliders"
        color="violet"
        title={t("ads.privacy.prepare")}
        subtitle={status}
        disabled={ads.busy}
        onPress={ads.prepareConsent}
      />
      {ads.privacyOptionsRequired && (
        <SettingRow
          icon="settings"
          color="slate"
          title={t("ads.privacy.options")}
          disabled={ads.busy}
          onPress={ads.openPrivacyOptions}
        />
      )}
    </SettingsGroup>
  );
}
