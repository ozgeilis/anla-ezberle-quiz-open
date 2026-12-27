import React, { useRef, useState } from "react";
import { Platform, View } from "react-native";
import { Button, Icon, type IconName, Tap, Txt } from "../../components/ui";
import { isRightToLeft } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { presentPreferenceText } from "../../localization/preference-presentation";
import { useTheme } from "../../theme/tokens";
import {
  type RowColor,
  rowColors,
  SettingRow,
  SettingsGroup,
  SwitchRow,
} from "../settings/SettingsLayout";
import { useSound } from "./SoundProvider";

const step = (value: number) =>
  Math.max(0, Math.min(1, Math.round(value * 10) / 10));

/** Drag anywhere on the track, or use the two speakers beside it. */
function VolumeRow({
  title,
  value,
  color,
  disabled,
  onChange,
}: {
  title: string;
  value: number;
  color: RowColor;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  const { t: tr, language, locale } = useLanguage();
  const t = useTheme();
  const width = useRef(1);
  const [dragged, setDragged] = useState<number | null>(null);
  const shown = dragged ?? value;
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(shown);
  const at = (x: number) => {
    const part = x / width.current;
    return step(isRightToLeft(language) ? 1 - part : part);
  };
  const speaker = (
    icon: IconName,
    label: string,
    by: number,
    blocked: boolean,
  ) => (
    <Tap
      label={label}
      onPress={() => onChange(step(value + by))}
      disabled={disabled || blocked}
      style={{
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={icon} size={20} color={t.muted} />
    </Tap>
  );
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 8,
        paddingVertical: 8,
      }}
    >
      {speaker("volume", tr("sound.decrease", { title }), -0.1, value <= 0)}
      <View
        accessible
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
        aria-valuetext={percent}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => {
          if (!disabled)
            onChange(
              step(
                value + (e.nativeEvent.actionName === "increment" ? 0.1 : -0.1),
              ),
            );
        }}
        onLayout={(e) => {
          width.current = Math.max(1, e.nativeEvent.layout.width);
        }}
        onStartShouldSetResponder={() => !disabled}
        onMoveShouldSetResponder={() => !disabled}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => setDragged(at(e.nativeEvent.locationX))}
        onResponderMove={(e) => setDragged(at(e.nativeEvent.locationX))}
        onResponderRelease={() => {
          if (dragged !== null && dragged !== value) onChange(dragged);
          setDragged(null);
        }}
        onResponderTerminate={() => setDragged(null)}
        style={{ flex: 1, height: 44, justifyContent: "center" }}
      >
        <View
          pointerEvents="none"
          style={{
            height: 8,
            borderRadius: 4,
            backgroundColor: t.track,
          }}
        >
          <View
            style={{
              width: `${shown * 100}%`,
              height: 8,
              borderRadius: 4,
              backgroundColor: rowColors[color],
            }}
          />
        </View>
        {/* Two growing spacers place the knob, so it follows the reading direction. */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            flexDirection: "row",
          }}
        >
          <View style={{ flex: shown }} />
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: "#FFFFFF",
              boxShadow: "0px 2px 6px rgba(17,28,54,0.30)",
            }}
          />
          <View style={{ flex: 1 - shown }} />
        </View>
      </View>
      {speaker("volume-2", tr("sound.increase", { title }), 0.1, value >= 1)}
      <Txt
        size={14}
        weight="bold"
        color={t.muted}
        tabular
        style={{ width: 48, textAlign: "center" }}
      >
        {percent}
      </Txt>
    </View>
  );
}

export function SoundSettings() {
  const { t: tr, language } = useLanguage();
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
  const change = (patch: Parameters<typeof save>[0]) => {
    activate();
    void save(patch);
  };
  return (
    <>
      <SettingsGroup title={tr("sound.music")}>
        <SwitchRow
          icon="music"
          color="violet"
          title={tr("sound.music")}
          value={p.musicEnabled}
          disabled={disabled}
          onChange={(musicEnabled) => change({ musicEnabled })}
        />
        <VolumeRow
          title={tr("sound.music.volume")}
          color="violet"
          value={p.musicVolume}
          disabled={disabled}
          onChange={(musicVolume) => change({ musicVolume })}
        />
      </SettingsGroup>
      <SettingsGroup
        title={tr("sound.effects")}
        footer={tr(Platform.OS === "web" ? "sound.web" : "sound.silent")}
      >
        <SwitchRow
          icon="volume-2"
          color="pink"
          title={tr("sound.effects")}
          value={p.effectsEnabled}
          disabled={disabled}
          onChange={(effectsEnabled) => change({ effectsEnabled })}
        />
        <VolumeRow
          title={tr("sound.volume")}
          color="pink"
          value={p.effectsVolume}
          disabled={disabled}
          onChange={(effectsVolume) => change({ effectsVolume })}
        />
        <SettingRow
          icon="play"
          color="teal"
          title={tr("sound.try")}
          disabled={disabled || !p.effectsEnabled || p.effectsVolume === 0}
          onPress={() => {
            activate();
            play("correct");
          }}
          trailing={<View />}
        />
      </SettingsGroup>
      {!!error && (
        <Txt size={14} color={t.danger} accessibilityRole="alert">
          {presentPreferenceText(language, error)}
        </Txt>
      )}
      {!ready && (
        <Button
          title={tr("sound.retry")}
          variant="outline"
          onPress={() => void retry()}
        />
      )}
    </>
  );
}
