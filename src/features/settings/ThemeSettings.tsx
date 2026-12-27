import React, { useRef, useState } from "react";
import { View, useColorScheme, useWindowDimensions } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGame } from "../../storage/GameProvider";
import type { Profile } from "../../storage/schema";
import { useTheme } from "../../theme/tokens";
import { ThemePreview } from "../profile/ThemePreview";
import { rowColors, SettingsGroup, SwitchRow } from "./SettingsLayout";

/** Three small pictures of the app; a tap applies and saves the look. */
export function ThemeSettings() {
  const { t: tr } = useLanguage();
  const { data, updateProfile } = useGame();
  const theme = useTheme();
  const system = useColorScheme();
  const { fontScale } = useWindowDimensions();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const lock = useRef(false);
  const save = async (patch: Partial<Profile>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFailed(false);
    try {
      if (!(await updateProfile(patch))) setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const stacked = fontScale > 1.35;
  return (
    <>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={tr("appearance.preview")}
        style={{ flexDirection: stacked ? "column" : "row", gap: 10 }}
      >
        {(["light", "dark", "system"] as const).map((value) => {
          const selected = data.profile.theme === value;
          return (
            <Tap
              key={value}
              fill={!stacked}
              role="radio"
              label={tr(`appearance.${value}.preview`)}
              selected={selected}
              disabled={busy}
              onPress={() => {
                if (!selected) void save({ theme: value });
              }}
              style={{
                alignItems: "center",
                gap: 10,
                padding: 10,
                paddingBottom: 14,
                borderRadius: 20,
                borderWidth: 2.5,
                borderColor: selected ? rowColors.teal : "transparent",
                backgroundColor: theme.card,
              }}
            >
              <ThemePreview
                dark={
                  value === "dark" || (value === "system" && system === "dark")
                }
                compact
              />
              <Txt size={15} weight={selected ? "bold" : "medium"}>
                {tr(`appearance.${value}`)}
              </Txt>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: selected ? 0 : 2,
                  borderColor: theme.border,
                  backgroundColor: selected ? rowColors.teal : "transparent",
                }}
              >
                {selected && <Icon name="check" size={15} color="#FFFFFF" />}
              </View>
            </Tap>
          );
        })}
      </View>
      {failed && (
        <Txt size={14} color={theme.danger} accessibilityRole="alert">
          {tr("appearance.error.retry")}
        </Txt>
      )}
      <SettingsGroup>
        <SwitchRow
          icon="wind"
          color="violet"
          title={tr("appearance.reduceMotion")}
          value={data.profile.reduceMotion}
          disabled={busy}
          onChange={(reduceMotion) => void save({ reduceMotion })}
        />
      </SettingsGroup>
    </>
  );
}
