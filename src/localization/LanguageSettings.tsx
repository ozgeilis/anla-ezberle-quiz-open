import { englishReleaseReady } from "./questions/catalog";
import React, { useState } from "react";
import { Button, Card, Tap, Txt } from "../components/ui";
import { useLanguage } from "./LanguageProvider";
import { useGame } from "../storage/GameProvider";
import type { Language } from "./language";
export function LanguageSettings() {
  const { language, t, error, selectLanguage, retry } = useLanguage();
  const { session } = useGame();
  const [busy, setBusy] = useState(false);
  return (
    <Card style={{ gap: 12 }}>
      <Txt weight="bold" accessibilityRole="header">
        {t("language.title")}
      </Txt>
      {(["tr", "en"] as const).map((value: Language) => (
        <Tap
          key={value}
          role="radio"
          selected={language === value}
          label={t(value === "tr" ? "language.tr" : "language.en")}
          disabled={busy}
          onPress={() => {
            setBusy(true);
            void selectLanguage(value).finally(() => setBusy(false));
          }}
          style={{ padding: 14, minHeight: 48, borderRadius: 12 }}
        >
          <Txt>
            {t(value === "tr" ? "language.tr" : "language.en")}
            {language === value ? " ✓" : ""}
          </Txt>
        </Tap>
      ))}
      {session && <Txt size={12}>{t("language.roundNotice")}</Txt>}
      {language === "en" && !englishReleaseReady && (
        <Txt size={12}>{t("language.preview")}</Txt>
      )}
      {error && (
        <>
          <Txt accessibilityRole="alert">
            {t(error === "read" ? "language.readError" : "language.saveError")}
          </Txt>
          {error === "read" && (
            <Button
              title={t("common.retry")}
              onPress={() => {
                void retry();
              }}
            />
          )}
        </>
      )}
    </Card>
  );
}

export function LanguagePreviewNotice() {
  const { language, t } = useLanguage();
  return language === "en" && !englishReleaseReady ? (
    <Txt size={12} accessibilityRole="alert">
      {t("language.preview")}
    </Txt>
  ) : null;
}
