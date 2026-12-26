import { presentPreferenceText } from "../../localization/preference-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { Platform, Switch, View } from "react-native";
import { Button, Card, Icon, Tap, Txt } from "../../components/ui";
import { colors as c, useTheme } from "../../theme/tokens";
import { useSound } from "./SoundProvider";
export function SoundSettings() {
  const { t: tr, language, locale } = useLanguage();
  const {
      preferences: p,
      ready,
      saving,
      error,
      save,
      retry,
      play,
      activate,
    } = useSound(),
    t = useTheme();
  const disabled = !ready || saving;
  const toggle = (
    title: string,
    enabled: boolean,
    change: (v: boolean) => void,
    icon: "volume-2" | "music",
  ) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 8,
      }}
    >
      <View
        style={{
          backgroundColor: t.mintSurface,
          padding: 12,
          borderRadius: 16,
        }}
      >
        <Icon name={icon} color={t.accent} size={23} />
      </View>
      <Txt weight="bold" style={{ flex: 1 }}>
        {title}
      </Txt>
      <Switch
        accessibilityLabel={title}
        value={enabled}
        disabled={disabled}
        onValueChange={(v) => {
          activate();
          change(v);
        }}
        trackColor={{ false: t.border, true: c.emerald }}
        thumbColor={c.white}
      />
    </View>
  );
  const volume = (
    title: string,
    value: number,
    key: "effectsVolume" | "musicVolume",
  ) => {
    const adjust = (by: number) => {
      activate();
      void save({
        [key]: Math.max(0, Math.min(1, Math.round((value + by) * 10) / 10)),
      });
    };
    return (
      <View style={{ gap: 9, paddingVertical: 8 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <Txt size={13} weight="bold" style={{ flex: 1 }}>
            {title}
          </Txt>
          <Txt size={14} weight="heavy" color={t.accent}>
            {new Intl.NumberFormat(locale, {
              style: "percent",
              maximumFractionDigits: 0,
            }).format(value)}
          </Txt>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Tap
            label={tr("sound.decrease", { title })}
            onPress={() => adjust(-0.1)}
            disabled={disabled || value <= 0}
            style={{
              width: 44,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 14,
              backgroundColor: t.mintSurface,
            }}
          >
            <Icon name="minus" color={t.accent} />
          </Tap>
          <View
            accessibilityRole="adjustable"
            accessibilityLabel={title}
            accessibilityValue={{
              min: 0,
              max: 100,
              now: Math.round(value * 100),
            }}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(value * 100)}
            aria-valuetext={new Intl.NumberFormat(locale, {
              style: "percent",
              maximumFractionDigits: 0,
            }).format(value)}
            accessibilityActions={[
              { name: "increment" },
              { name: "decrement" },
            ]}
            onAccessibilityAction={(e) => {
              if (!disabled)
                adjust(e.nativeEvent.actionName === "increment" ? 0.1 : -0.1);
            }}
            style={{
              flex: 1,
              height: 12,
              borderRadius: 8,
              overflow: "hidden",
              backgroundColor: t.border,
            }}
          >
            <View
              style={{
                width: `${value * 100}%`,
                height: "100%",
                borderRadius: 8,
                backgroundColor: c.emerald,
              }}
            />
          </View>
          <Tap
            label={tr("sound.increase", { title })}
            onPress={() => adjust(0.1)}
            disabled={disabled || value >= 1}
            style={{
              width: 44,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 14,
              backgroundColor: t.mintSurface,
            }}
          >
            <Icon name="plus" color={t.accent} />
          </Tap>
        </View>
      </View>
    );
  };
  return (
    <Card style={{ gap: 10 }}>
      <Txt accessibilityRole="header" size={21} weight="heavy">
        {tr("sound.music")}
      </Txt>
      <Txt size={13} color={t.muted}>
        {tr("sound.music.hint")}
      </Txt>
      {toggle(
        tr("sound.music"),
        p.musicEnabled,
        (v) => {
          void save({ musicEnabled: v });
        },
        "music",
      )}
      {volume(tr("sound.music.volume"), p.musicVolume, "musicVolume")}
      <View style={{ height: 1, backgroundColor: t.border }} />
      <Txt accessibilityRole="header" size={21} weight="heavy">
        {tr("sound.effects")}
      </Txt>
      <Txt size={13} color={t.muted}>
        {tr("sound.hint")}
      </Txt>
      {toggle(
        tr("sound.effects"),
        p.effectsEnabled,
        (v) => {
          void save({ effectsEnabled: v });
        },
        "volume-2",
      )}
      {volume(tr("sound.volume"), p.effectsVolume, "effectsVolume")}
      <Button
        title={tr("sound.try")}
        variant="outline"
        icon="volume-2"
        compact
        disabled={disabled || !p.effectsEnabled || p.effectsVolume === 0}
        onPress={() => {
          activate();
          play("correct");
        }}
      />
      {saving && (
        <Txt size={12} color={t.muted} accessibilityLiveRegion="polite">
          {tr("sound.saving")}
        </Txt>
      )}
      {!!error && (
        <Txt
          size={13}
          color={t.dark ? c.softCoral : c.danger}
          accessibilityRole="alert"
        >
          {presentPreferenceText(language, error)}
        </Txt>
      )}
      {!ready && (
        <Button
          title={tr("sound.retry")}
          compact
          variant="outline"
          onPress={() => void retry()}
        />
      )}
      <Txt size={12} color={t.muted}>
        {tr("sound.background")}{" "}
        {Platform.OS === "web" ? tr("sound.web") : tr("sound.silent")}
      </Txt>
    </Card>
  );
}
