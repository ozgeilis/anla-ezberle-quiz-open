import { englishReleaseReady } from "./questions/catalog";
import React, { useState } from "react";
import { View } from "react-native";
import { Button, Txt } from "../components/ui";
import { ChoiceRow, SettingsGroup } from "../features/settings/SettingsLayout";
import { useLanguage } from "./LanguageProvider";
import { useGame } from "../storage/GameProvider";
import { useTheme } from "../theme/tokens";
import { languages, type Language } from "./language";

/** Every language under its own name, whatever the app speaks right now. */
export const languageNames: Record<Language, string> = {
  tr: "Türkçe",
  en: "English",
  az: "Azərbaycanca",
  ar: "العربية",
};

/** Settings page: one language per row, applied at once. */
export function LanguageSettings() {
  const { language, t, error, selectLanguage, retry } = useLanguage();
  const { session } = useGame();
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  return (
    <>
      <View accessibilityRole="radiogroup">
        <SettingsGroup
          inset={16}
          footer={session ? t("language.roundNotice") : undefined}
        >
          {languages.map((value) => (
            <ChoiceRow
              key={value}
              title={languageNames[value]}
              label={languageNames[value]}
              selected={language === value}
              disabled={busy}
              onPress={() => {
                setBusy(true);
                void selectLanguage(value).finally(() => setBusy(false));
              }}
            />
          ))}
        </SettingsGroup>
      </View>
      {error && (
        <View style={{ gap: 12 }}>
          <Txt size={14} color={theme.danger} accessibilityRole="alert">
            {t(error === "read" ? "language.readError" : "language.saveError")}
          </Txt>
          {error === "read" && (
            <Button
              title={t("common.retry")}
              variant="outline"
              onPress={() => {
                void retry();
              }}
            />
          )}
        </View>
      )}
    </>
  );
}

export function LanguagePreviewNotice() {
  const { language, t } = useLanguage();
  const theme = useTheme();
  return language === "en" && !englishReleaseReady ? (
    <View
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: theme.goldSurface,
        borderBottomWidth: 1,
        borderColor: theme.border,
      }}
    >
      <Txt size={12} color={theme.goldInk} accessibilityRole="alert">
        {t("language.preview")}
      </Txt>
    </View>
  ) : null;
}
