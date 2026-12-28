import React, { useState } from "react";
import { View } from "react-native";
import { Button, Icon, TextAction, Txt } from "../../components/ui";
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
        padding: 16,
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
            width: 50,
            height: 50,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#C77700",
          }}
        >
          <Icon name="bell" size={25} color="#FFFFFF" />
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
      <Button
        title={t("reminders.ask.yes")}
        icon="bell"
        variant="mustard"
        disabled={busy}
        onPress={() => answer(true)}
      />
      <TextAction
        title={t("reminders.ask.no")}
        color={tile.ink}
        disabled={busy}
        onPress={() => answer(false)}
      />
    </View>
  );
}
