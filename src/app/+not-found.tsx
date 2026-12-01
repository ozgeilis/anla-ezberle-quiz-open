import { useLanguage } from "../localization/LanguageProvider";
import React from "react";
import { useRouter } from "expo-router";
import { Button, Card, Page, Txt } from "../components/ui";
export default function NotFound() {
  const { t } = useLanguage();
  const router = useRouter();
  return (
    <Page
      title={t("shell.notFound.title")}
      subtitle={t("shell.notFound.subtitle")}
    >
      <Card style={{ gap: 16 }}>
        <Txt>{t("shell.notFound.detail")}</Txt>
        <Button
          title={t("shell.notFound.home")}
          icon="home"
          onPress={() => router.replace("/")}
        />
      </Card>
    </Page>
  );
}
