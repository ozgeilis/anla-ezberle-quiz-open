import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { Switch, View, useColorScheme } from "react-native";
import { Icon, Tap, Txt, s } from "../../components/ui";
import type { Profile } from "../../storage/schema";
import { colors as c, shadows, useTheme } from "../../theme/tokens";
import { ThemePreview } from "./ThemePreview";

export function AppearanceChoices({
  selectedTheme,
  reduceMotion,
  wide,
  busy,
  presentation,
  onSelectTheme,
  onReduceMotionChange,
}: {
  selectedTheme: Profile["theme"];
  reduceMotion: boolean;
  wide: boolean;
  busy: boolean;
  presentation: "modal" | "screen";
  onSelectTheme: (theme: Profile["theme"]) => void;
  onReduceMotionChange: (reduceMotion: boolean) => void;
}) {
  const { t: tr } = useLanguage();
  const theme = useTheme();
  const system = useColorScheme();
  return (
    <>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={tr("appearance.preview")}
        style={{ gap: 14 }}
      >
        {presentation === "screen" ? (
          (["light", "dark", "system"] as const).map((value) => {
            const selected = selectedTheme === value;
            const label =
              value === "light"
                ? tr("appearance.light.preview")
                : value === "dark"
                  ? tr("appearance.dark.preview")
                  : tr("appearance.system.preview");
            return (
              <Tap
                key={value}
                role="radio"
                label={label}
                selected={selected}
                disabled={busy}
                onPress={() => onSelectTheme(value)}
                style={{
                  minHeight: 112,
                  padding: 10,
                  borderRadius: 16,
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? theme.accent : theme.border,
                  backgroundColor: selected ? theme.mintSurface : theme.card,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <ThemePreview
                  dark={
                    value === "dark" ||
                    (value === "system" && system === "dark")
                  }
                  compact
                />
                <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <Txt weight="bold" size={15}>
                    {value === "light"
                      ? tr("appearance.light")
                      : value === "dark"
                        ? tr("appearance.dark")
                        : tr("appearance.system")}
                  </Txt>
                  <Txt size={12} color={theme.muted}>
                    {value === "system"
                      ? tr("appearance.system.detail")
                      : value === "light"
                        ? tr("appearance.light.detail")
                        : tr("appearance.dark.detail")}
                  </Txt>
                </View>
                <Icon
                  size={18}
                  name={selected ? "check-circle" : "circle"}
                  color={selected ? theme.accent : theme.muted}
                />
              </Tap>
            );
          })
        ) : (
          <>
            <View
              style={{
                flexDirection: wide ? "row" : "column",
                gap: 14,
              }}
            >
              {(["light", "dark"] as const).map((value) => {
                const selected = selectedTheme === value;
                return (
                  <Tap
                    key={value}
                    fill={wide}
                    role="radio"
                    label={
                      value === "light"
                        ? tr("appearance.light.preview")
                        : tr("appearance.dark.preview")
                    }
                    selected={selected}
                    disabled={busy}
                    onPress={() => onSelectTheme(value)}
                    style={{
                      padding: 10,
                      gap: 10,
                      borderRadius: 24,
                      borderWidth: 2,
                      borderColor: selected ? theme.goldBorder : theme.border,
                      backgroundColor: selected
                        ? theme.goldSurface
                        : theme.card,
                      boxShadow: selected ? shadows.selected : shadows.card,
                    }}
                  >
                    <ThemePreview dark={value === "dark"} />
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                        padding: 3,
                      }}
                    >
                      <Icon
                        name={value === "light" ? "sun" : "moon"}
                        color={selected ? theme.goldInk : theme.accent}
                      />
                      <Txt
                        size={16}
                        weight="heavy"
                        style={{ flex: 1 }}
                        color={selected ? theme.goldInk : theme.text}
                      >
                        {value === "light"
                          ? tr("appearance.light.title")
                          : tr("appearance.dark.title")}
                      </Txt>
                      <Icon
                        name={selected ? "check-circle" : "circle"}
                        size={21}
                        color={selected ? theme.goldInk : theme.muted}
                      />
                    </View>
                  </Tap>
                );
              })}
            </View>
            <Tap
              label={tr("appearance.system.preview")}
              role="radio"
              selected={selectedTheme === "system"}
              disabled={busy}
              onPress={() => onSelectTheme("system")}
              style={{
                borderRadius: 16,
                borderWidth: 1,
                borderColor:
                  selectedTheme === "system" ? theme.goldBorder : theme.border,
                padding: 12,
                gap: 5,
                backgroundColor: theme.card,
              }}
            >
              <View style={[s.row, { gap: 8 }]}>
                <Icon name="monitor" size={19} color={theme.accent} />
                <Txt weight="bold" style={{ flex: 1 }}>
                  {tr("appearance.system.preview")}
                </Txt>
                <Icon
                  name={selectedTheme === "system" ? "check-circle" : "circle"}
                  color={theme.goldInk}
                  size={21}
                />
              </View>
              <Txt size={12} color={theme.muted}>
                {tr("appearance.system.current", {
                  theme: tr(
                    system === "dark" ? "appearance.dark" : "appearance.light",
                  ),
                })}
              </Txt>
            </Tap>
          </>
        )}
      </View>
      <View
        style={[
          s.row,
          { gap: 12, justifyContent: "space-between", padding: 4 },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Txt weight="bold">{tr("appearance.reduceMotion")}</Txt>
          <Txt size={12} color={theme.muted}>
            {tr("appearance.reduceMotion.detail")}
          </Txt>
        </View>
        <Switch
          disabled={busy}
          accessibilityLabel={tr("appearance.reduceMotion")}
          value={reduceMotion}
          onValueChange={onReduceMotionChange}
          trackColor={{ true: c.emerald, false: theme.border }}
        />
      </View>
    </>
  );
}
