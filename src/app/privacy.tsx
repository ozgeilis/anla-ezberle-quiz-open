import { useLanguage } from "../localization/LanguageProvider";
import { brand } from "../branding/identity";
import React from "react";
import { Linking } from "react-native";
import { useRouter } from "expo-router";
import { Button, Card, Page, Txt } from "../components/ui";

export default function PrivacyScreen() {
  const { t } = useLanguage();
  const router = useRouter();
  return (
    <Page
      title={t("privacy.title")}
      subtitle={`${t("app.title")} · ${brand.developer}`}
    >
      <Card style={{ gap: 14 }}>
        <Txt weight="heavy" size={20}>
          {t("privacy.control")}
        </Txt>
        <Txt size={12}>{t("privacy.updated")}</Txt>
        <Txt>
          {t("privacy.intro", {
            app: t("app.title"),
            legacy: brand.legacyTitle,
            developer: brand.developer,
          })}
        </Txt>
        <Txt weight="heavy">{t("privacy.device.title")}</Txt>
        <Txt>{t("privacy.device.body")}</Txt>
        <Txt weight="heavy">{t("privacy.language.title")}</Txt>
        <Txt>{t("privacy.language.body")}</Txt>
        <Txt weight="heavy">{t("privacy.online.title")}</Txt>
        <Txt>{t("privacy.online.body")}</Txt>
        <Txt>{t("privacy.google")}</Txt>
        <Txt>{t("privacy.apple")}</Txt>
        <Txt weight="heavy">{t("privacy.visibility.title")}</Txt>
        <Txt>{t("privacy.visibility.body")}</Txt>
        <Txt>{t("privacy.ranking.body")}</Txt>
        <Txt>{t("privacy.solo.body")}</Txt>
        <Txt>{t("privacy.meclis.body")}</Txt>
        <Txt>{t("privacy.username.body")}</Txt>
        <Txt weight="heavy">{t("privacy.safety.title")}</Txt>
        <Txt>{t("privacy.safety.body")}</Txt>
        <Txt weight="heavy">{t("privacy.push.title")}</Txt>
        <Txt>{t("privacy.push.body")}</Txt>
        <Txt>{t("privacy.push.retention")}</Txt>
        <Txt>{t("privacy.reminders.body")}</Txt>
        <Txt weight="heavy">{t("privacy.ads.title")}</Txt>
        <Txt>{t("privacy.ads.web")}</Txt>
        <Txt>{t("privacy.ads.iosSdk")}</Txt>
        <Txt>{t("privacy.ads.androidSdk")}</Txt>
        <Txt>{t("privacy.ads.iosPolicy")}</Txt>
        <Txt>{t("privacy.ads.rewarded")}</Txt>
        <Txt weight="heavy">{t("privacy.deletion.title")}</Txt>
        <Txt>{t("privacy.deletion.method")}</Txt>
        <Txt>{t("privacy.deletion.apple")}</Txt>
        <Txt>{t("privacy.deletion.effects")}</Txt>
        <Txt weight="heavy">{t("privacy.retention.title")}</Txt>
        <Txt>{t("privacy.retention.moderation")}</Txt>
        <Txt>{t("privacy.retention.providers")}</Txt>
        <Button
          title={t("privacy.openDeletion")}
          onPress={() => router.push("/account-delete")}
        />
        <Button
          title={t("privacy.contact")}
          variant="outline"
          onPress={() => void Linking.openURL("mailto:kovynelstudio@gmail.com")}
        />
      </Card>
    </Page>
  );
}
