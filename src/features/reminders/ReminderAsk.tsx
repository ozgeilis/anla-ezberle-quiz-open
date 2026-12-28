import React, { useState } from "react";
import { View } from "react-native";
import { Button, Icon, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import { useReminders } from "./ReminderProvider";

/** Offered once a round is done; the phone's own question follows a yes. */
export function ReminderAsk() {
  const { t } = useLanguage(),
    theme = useTheme(),
    { offer, setEnabled } = useReminders(),
    [busy, setBusy] = useState(false);
  if (!offer) return null;
  const tile = homeTile("gold", theme.dark);
  const answer = (enabled: boolean) => {
    setBusy(true);
    void setEnabled(enabled)
      .catch(() => undefined)
      .finally(() => setBusy(false));
  };
  return (
    <View
      testID="reminder-ask"
      style={{
        padding: 14,
        gap: 12,
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: tile.edge,
        backgroundColor: tile.fill,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 15,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#C77700",
          }}
        >
          <Icon name="bell" size={23} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={18} face="display" weight="bold" color={tile.ink}>
            {t("reminders.ask.title")}
          </Txt>
          <Txt size={14} weight="medium" color={tile.ink}>
            {t("reminders.ask.detail")}
          </Txt>
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ flex: 2 }}>
          <Button
            title={t("reminders.ask.no")}
            variant="outline"
            compact
            disabled={busy}
            onPress={() => answer(false)}
          />
        </View>
        <View style={{ flex: 3 }}>
          <Button
            title={t("reminders.ask.yes")}
            variant="mustard"
            compact
            disabled={busy}
            onPress={() => answer(true)}
          />
        </View>
      </View>
    </View>
  );
}
