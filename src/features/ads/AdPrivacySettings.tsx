import { useLanguage } from "../../localization/LanguageProvider";
import { presentAdPrivacyText } from "../../localization/ad-privacy-presentation";
import React from "react";
import { Platform } from "react-native";
import { Button, Card, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useAds } from "./AdProvider";
import { adConfig } from "./adConfig";

export function AdPrivacySettings() {
  const { t, language } = useLanguage();
  const ads = useAds(),
    theme = useTheme();
  if (!ads.enabled) return null;
  return (
    <Card style={{ gap: 12 }}>
      <Txt weight="bold">{t("ads.privacy.title")}</Txt>
      <Txt size={12}>
        {adConfig.mode === "live"
          ? t("ads.privacy.live")
          : t("ads.privacy.test")}{" "}
        {t("ads.privacy.placement")}
      </Txt>
      <Button
        title={t("ads.privacy.prepare")}
        disabled={ads.busy}
        onPress={ads.prepareConsent}
        variant="outline"
      />
      {ads.privacyOptionsRequired && (
        <Button
          title={t("ads.privacy.options")}
          disabled={ads.busy}
          onPress={ads.openPrivacyOptions}
          variant="outline"
        />
      )}
      <Txt size={12} color={theme.muted}>
        {t("ads.privacy.data")}
        {Platform.OS === "ios" ? ` ${t("ads.privacy.att")}` : ""}{" "}
        {t("ads.privacy.revoke")}
      </Txt>
      <Txt size={12} accessibilityLiveRegion="polite" color={theme.muted}>
        {ads.busy
          ? t("ads.privacy.checking")
          : presentAdPrivacyText(language, ads.error) ||
            (ads.ready ? t("ads.privacy.ready") : t("ads.privacy.notReady"))}
      </Txt>
    </Card>
  );
}
