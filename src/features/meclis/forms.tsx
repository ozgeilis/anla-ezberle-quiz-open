import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { Icon, Tap, Txt, type IconName } from "../../components/ui";
import { avatarCatalog } from "../../domain/profile/avatars";
import { cleanName, NAME_LENGTH } from "../../domain/meclis/model";
import { useLanguage } from "../../localization/LanguageProvider";
import { Face, Field, GLASS, GLASS_EDGE, INK, SOFT_INK } from "./parts";
import type { GuestName } from "./seat";
export function Heading({ children }: React.PropsWithChildren) {
  return (
    <Txt accessibilityRole="header" size={18} weight="heavy" color={INK}>
      {children}
    </Txt>
  );
}
export function Problem({ text }: { text: string }) {
  if (!text) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 14,
        borderRadius: 18,
        backgroundColor: "#FFFFFF",
      }}
    >
      <Icon name="alert-circle" size={22} color="#A3123F" />
      <Txt
        accessibilityRole="alert"
        size={15}
        weight="bold"
        color="#7A0B2E"
        style={{ flex: 1 }}
      >
        {text}
      </Txt>
    </View>
  );
}
/** One choice out of a few, drawn as vivid pills. */
export function Pills<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ flexDirection: "row", gap: 8 }}
    >
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Tap
            key={option.value}
            fill
            role="radio"
            selected={on}
            label={`${label}: ${option.label}`}
            onPress={() => onChange(option.value)}
            style={{
              minHeight: 50,
              borderRadius: 17,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 4,
              backgroundColor: on ? "#FFC928" : GLASS,
              borderWidth: 1.5,
              borderColor: on ? "#FFC928" : GLASS_EDGE,
            }}
          >
            <Txt
              size={16}
              weight="heavy"
              color={on ? "#3A2300" : INK}
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
            >
              {option.label}
            </Txt>
          </Tap>
        );
      })}
    </View>
  );
}
export function OptionCard({
  icon,
  title,
  detail,
  selected,
  onPress,
}: {
  icon: IconName;
  title: string;
  detail: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Tap
      fill
      role="radio"
      selected={selected}
      label={`${title}. ${detail}`}
      onPress={onPress}
      style={{
        minHeight: 128,
        padding: 14,
        gap: 6,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: selected ? "#FFC928" : GLASS,
        borderWidth: 1.5,
        borderColor: selected ? "#FFC928" : GLASS_EDGE,
      }}
    >
      <Icon name={icon} size={30} color={selected ? "#3A2300" : INK} />
      <Txt
        size={16}
        weight="heavy"
        color={selected ? "#3A2300" : INK}
        style={{ textAlign: "center" }}
      >
        {title}
      </Txt>
      <Txt
        size={13}
        weight="semibold"
        color={selected ? "#3A2300" : SOFT_INK}
        style={{ textAlign: "center" }}
      >
        {detail}
      </Txt>
    </Tap>
  );
}
/** Nickname and picture: all a guest ever gives us. */
export function NameForm({
  value,
  onChange,
}: {
  value: GuestName;
  onChange: (value: GuestName) => void;
}) {
  const { t } = useLanguage();
  // The picture already chosen leads the row, so it is never out of sight.
  const [faces] = useState(() => {
    const at = avatarCatalog.findIndex((x) => x.id === value.avatar);
    return at < 1
      ? [...avatarCatalog]
      : [...avatarCatalog.slice(at), ...avatarCatalog.slice(0, at)];
  });
  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 8 }}>
        <Heading>{t("meclis.name")}</Heading>
        <Field
          label={t("meclis.name")}
          placeholder={t("meclis.name.hint")}
          value={value.name}
          maxLength={NAME_LENGTH.max}
          autoCorrect={false}
          autoComplete="off"
          onChangeText={(name) => onChange({ ...value, name })}
          onBlur={() => onChange({ ...value, name: cleanName(value.name) })}
        />
      </View>
      <View style={{ gap: 8 }}>
        <Heading>{t("meclis.avatar")}</Heading>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 10, paddingVertical: 4 }}
        >
          {faces.map(({ id }) => {
            const on = id === value.avatar;
            return (
              <Tap
                key={id}
                role="radio"
                selected={on}
                label={t("meclis.avatar.item", { number: id + 1 })}
                onPress={() => onChange({ ...value, avatar: id })}
                style={{
                  borderRadius: 40,
                  padding: 4,
                  backgroundColor: on ? "#FFC928" : "transparent",
                }}
              >
                <Face avatar={id} size={58} />
              </Tap>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}
