import { englishReleaseReady } from "./questions/catalog";
import React, { useState } from "react";
import { View } from "react-native";
import { Button, Icon, Tap, Txt } from "../components/ui";
import { useLanguage } from "./LanguageProvider";
import { useGame } from "../storage/GameProvider";
import { useTheme } from "../theme/tokens";
import { languages, type Language } from "./language";

/** Settings row: globe · "Dil / Language" · TR | EN segmented control. */
export function LanguageSettings() {
  const { language, t, error, selectLanguage, retry } = useLanguage();
  const { session } = useGame();
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const notes = [
    session && t("language.roundNotice"),
    ((language === "en" && !englishReleaseReady) || language === "ar") &&
      t("language.preview"),
  ].filter(Boolean) as string[];
  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 10, gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: theme.mintSurface,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="globe" size={17} color={theme.accent} />
        </View>
        <Txt
          size={15}
          weight="medium"
          accessibilityRole="header"
          style={{ flex: 1, minWidth: 0 }}
        >
          {t("language.title")}
        </Txt>
        <View
          accessibilityRole="radiogroup"
          style={{
            flexDirection: "row",
            padding: 3,
            borderRadius: 10,
            backgroundColor: theme.panel,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          {languages.map((value: Language) => {
            const active = language === value;
            return (
              <Tap
                key={value}
                role="radio"
                selected={active}
                label={
                  value === "ar"
                    ? "العربية"
                    : t(value === "tr" ? "language.tr" : "language.en")
                }
                disabled={busy}
                onPress={() => {
                  setBusy(true);
                  void selectLanguage(value).finally(() => setBusy(false));
                }}
                style={{
                  minWidth: 48,
                  minHeight: 36,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: active ? theme.card : "transparent",
                  boxShadow: active ? "0px 1px 2px rgba(5,44,39,0.12)" : "none",
                }}
              >
                <Txt
                  size={13}
                  weight={active ? "semibold" : "medium"}
                  color={active ? theme.text : theme.muted}
                >
                  {value.toUpperCase()}
                </Txt>
              </Tap>
            );
          })}
        </View>
      </View>
      {notes.map((note) => (
        <Txt
          key={note}
          size={13}
          color={theme.muted}
          style={{ marginLeft: 44 }}
        >
          {note}
        </Txt>
      ))}
      {error && (
        <View style={{ marginLeft: 44, gap: 8 }}>
          <Txt size={13} color={theme.danger} accessibilityRole="alert">
            {t(error === "read" ? "language.readError" : "language.saveError")}
          </Txt>
          {error === "read" && (
            <Button
              title={t("common.retry")}
              variant="outline"
              compact
              onPress={() => {
                void retry();
              }}
            />
          )}
        </View>
      )}
    </View>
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
