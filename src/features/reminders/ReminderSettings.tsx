import React, { useState } from "react";
import { reminderHours } from "../../domain/reminders/plan";
import { useLanguage } from "../../localization/LanguageProvider";
import {
  ChoiceRow,
  SettingsGroup,
  SwitchRow,
} from "../settings/SettingsLayout";
import { useReminders } from "./ReminderProvider";

export function ReminderSettings() {
  const { t } = useLanguage(),
    reminders = useReminders(),
    [busy, setBusy] = useState(false);
  if (!reminders.supported) return null;
  return (
    <>
      <SettingsGroup testID="reminder-settings">
        <SwitchRow
          icon="clock"
          color="gold"
          title={t("reminders.title")}
          subtitle={t("reminders.detail")}
          value={reminders.active}
          disabled={busy || reminders.blocked}
          onChange={(enabled) => {
            setBusy(true);
            void reminders
              .setEnabled(enabled)
              .catch(() => undefined)
              .finally(() => setBusy(false));
          }}
        />
      </SettingsGroup>
      {reminders.active && (
        <SettingsGroup title={t("reminders.hour")} inset={16}>
          {reminderHours.map((hour) => {
            const time = `${String(hour).padStart(2, "0")}:00`;
            const name = t(`reminders.hour.${hour}`);
            return (
              <ChoiceRow
                key={hour}
                title={name}
                subtitle={time}
                label={`${name}, ${time}`}
                selected={reminders.hour === hour}
                onPress={() =>
                  void reminders.setHour(hour).catch(() => undefined)
                }
              />
            );
          })}
        </SettingsGroup>
      )}
    </>
  );
}
