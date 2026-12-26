import React from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { Icon, type IconName, Tap, Txt } from "../../components/ui";
import { homeTile } from "../../theme/palette";
import { fonts, useTheme } from "../../theme/tokens";

const solid = {
  teal: "#00827D",
  blue: "#2F62D9",
  violet: "#6A45E8",
  gold: "#C77700",
  coral: "#E8432E",
} as const;
export type PanelTone = keyof typeof solid;

/** One subject per card: a coloured symbol, its title, then the controls. */
export function ProfilePanel({
  tone,
  icon,
  title,
  action,
  children,
}: React.PropsWithChildren<{
  tone: PanelTone;
  icon: IconName;
  title: string;
  action?: React.ReactNode;
}>) {
  const t = useTheme(),
    tile = homeTile(tone, t.dark);
  return (
    <View
      style={{
        padding: 16,
        gap: 14,
        borderRadius: 26,
        borderWidth: 2,
        borderColor: tile.edge,
        backgroundColor: tile.fill,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: solid[tone],
          }}
        >
          <Icon name={icon} size={21} color="#FFFFFF" />
        </View>
        <Txt
          size={20}
          face="display"
          weight="bold"
          color={tile.ink}
          accessibilityRole="header"
          style={{ flex: 1 }}
        >
          {title}
        </Txt>
        {action}
      </View>
      {children}
    </View>
  );
}
export function PanelInput({
  tone,
  prefix,
  ...props
}: TextInputProps & { tone: PanelTone; prefix?: string }) {
  const t = useTheme(),
    tile = homeTile(tone, t.dark);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        minHeight: 56,
        paddingHorizontal: 16,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: tile.edge,
        backgroundColor: t.dark ? t.background : "#FFFFFF",
      }}
    >
      {prefix && (
        <Txt size={18} weight="heavy" color={t.dark ? tile.ink : solid[tone]}>
          {prefix}
        </Txt>
      )}
      <TextInput
        placeholderTextColor={t.muted}
        {...props}
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 52,
          paddingLeft: prefix ? 3 : 0,
          fontFamily: fonts.semibold,
          fontSize: 18,
          color: t.text,
        }}
      />
    </View>
  );
}
/** A square shortcut: symbol above, short name below, equal widths in a row. */
export function ShortcutTile({
  tone,
  icon,
  title,
  label,
  onPress,
}: {
  tone: PanelTone;
  icon: IconName;
  title: string;
  label: string;
  onPress: () => void;
}) {
  const t = useTheme(),
    tile = homeTile(tone, t.dark);
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Tap
        label={label}
        onPress={onPress}
        style={{
          flex: 1,
          alignItems: "center",
          gap: 10,
          paddingVertical: 16,
          paddingHorizontal: 5,
          borderRadius: 24,
          borderWidth: 2,
          borderColor: tile.edge,
          backgroundColor: tile.fill,
        }}
      >
        <View
          style={{
            width: 50,
            height: 50,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: solid[tone],
          }}
        >
          <Icon name={icon} size={24} color="#FFFFFF" />
        </View>
        <Txt
          size={12}
          weight="heavy"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          color={tile.ink}
          maxFontSizeMultiplier={1.2}
          style={{ textAlign: "center", alignSelf: "stretch" }}
        >
          {title}
        </Txt>
      </Tap>
    </View>
  );
}
