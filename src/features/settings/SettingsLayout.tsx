import { isRightToLeft } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  View,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { Icon, type IconName, Tap, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";

/** One solid colour per subject, white symbol on top. */
export const rowColors = {
  teal: "#00827D",
  blue: "#2F62D9",
  violet: "#6A45E8",
  gold: "#C77700",
  coral: "#E8432E",
  pink: "#D6337F",
  green: "#178A4C",
  slate: "#54617D",
} as const;
export type RowColor = keyof typeof rowColors;
const lift =
  "0px 1px 2px rgba(17,28,54,0.05), 0px 8px 22px rgba(17,28,54,0.06)";

/** A titled group of rows on one surface, separated by hairline dividers. */
export function SettingsGroup({
  title,
  footer,
  children,
  testID,
  inset = 60,
}: React.PropsWithChildren<{
  title?: string;
  footer?: string;
  testID?: string;
  /** Where the divider starts: under the text, not under the symbol. */
  inset?: number;
}>) {
  const t = useTheme();
  const rows = React.Children.toArray(children).filter(Boolean);
  if (!rows.length) return null;
  return (
    <View style={{ gap: 8 }} testID={testID}>
      {title && (
        <Txt
          size={14}
          weight="semibold"
          face="body"
          color={t.muted}
          accessibilityRole="header"
          style={{ paddingHorizontal: 16 }}
        >
          {title}
        </Txt>
      )}
      <View
        style={{
          backgroundColor: t.card,
          borderRadius: 20,
          boxShadow: t.dark ? "none" : lift,
        }}
      >
        {rows.map((row, index) => (
          <React.Fragment key={index}>
            {index > 0 && (
              <View style={{ flexDirection: "row" }}>
                <View style={{ width: inset }} />
                <View
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: t.dark ? "#33456B" : "#E7EBF5",
                  }}
                />
              </View>
            )}
            {row}
          </React.Fragment>
        ))}
      </View>
      {footer && (
        <Txt size={13} color={t.muted} style={{ paddingHorizontal: 16 }}>
          {footer}
        </Txt>
      )}
    </View>
  );
}

export function RowSymbol({ icon, color }: { icon: IconName; color: string }) {
  return (
    <View
      style={{
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: color,
      }}
    >
      <Icon name={icon} size={17} color="#FFFFFF" />
    </View>
  );
}

/** Icon · title · optional value · chevron (or a custom trailing control). */
export function SettingRow({
  title,
  subtitle,
  value,
  icon,
  color = "teal",
  onPress,
  trailing,
  tone = "default",
  disabled,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  icon?: IconName;
  color?: RowColor;
  onPress?: () => void;
  trailing?: React.ReactNode;
  tone?: "default" | "danger";
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const { fontScale } = useWindowDimensions();
  // Large text: the value moves under the title so neither is squeezed.
  const stacked = fontScale > 1.35;
  const content = (
    <>
      {icon && (
        <RowSymbol
          icon={icon}
          color={rowColors[tone === "danger" ? "coral" : color]}
        />
      )}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt
          size={16}
          weight="medium"
          color={tone === "danger" ? t.danger : t.text}
        >
          {title}
        </Txt>
        {subtitle && (
          <Txt size={13} color={t.muted}>
            {subtitle}
          </Txt>
        )}
        {value && stacked && (
          <Txt size={14} color={t.muted}>
            {value}
          </Txt>
        )}
      </View>
      {value && !stacked && (
        <Txt
          size={15}
          color={t.muted}
          numberOfLines={1}
          style={{ maxWidth: "50%" }}
        >
          {value}
        </Txt>
      )}
      {trailing ??
        (onPress && <Icon name="chevron-right" size={18} color={t.muted} />)}
    </>
  );
  const style = {
    minHeight: 58,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
  };
  return onPress ? (
    <Tap
      label={accessibilityLabel ?? (value ? `${title}, ${value}` : title)}
      onPress={onPress}
      disabled={disabled}
      style={style}
    >
      {content}
    </Tap>
  ) : (
    <View style={style}>{content}</View>
  );
}

/** The same row with an on/off switch at its end. */
export function SwitchRow({
  value,
  disabled,
  onChange,
  subtitle,
  ...row
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  color?: RowColor;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  const t = useTheme();
  return (
    <SettingRow
      {...row}
      subtitle={subtitle}
      trailing={
        <View style={Platform.OS === "web" ? { direction: "ltr" } : undefined}>
          <Switch
            accessibilityLabel={row.title}
            accessibilityHint={subtitle}
            value={value}
            disabled={disabled}
            onValueChange={onChange}
            trackColor={{
              true: rowColors.teal,
              false: t.dark ? "#4C6088" : "#CBD3E4",
            }}
            thumbColor="#FFFFFF"
            {...(Platform.OS === "web" ? { activeThumbColor: "#FFFFFF" } : {})}
          />
        </View>
      }
    />
  );
}

/** One choice out of several; the chosen one carries a check mark. */
export function ChoiceRow({
  title,
  subtitle,
  label,
  selected,
  disabled,
  onPress,
}: {
  title: string;
  subtitle?: string;
  label: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const { language } = useLanguage();
  return (
    <Tap
      role="radio"
      label={label}
      selected={selected}
      disabled={disabled}
      onPress={onPress}
      style={{
        minHeight: 58,
        paddingHorizontal: 16,
        paddingVertical: 11,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt
          size={16}
          weight={selected ? "semibold" : "medium"}
          // A language name in another script still starts at the row's start.
          style={isRightToLeft(language) ? undefined : { textAlign: "left" }}
        >
          {title}
        </Txt>
        {subtitle && (
          <Txt size={13} color={t.muted}>
            {subtitle}
          </Txt>
        )}
      </View>
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: selected ? 0 : 2,
          borderColor: t.border,
          backgroundColor: selected ? rowColors.teal : "transparent",
        }}
      >
        {selected && <Icon name="check" size={16} color="#FFFFFF" />}
      </View>
    </Tap>
  );
}

export function SettingsFrame({
  title,
  children,
  footer,
  onBack,
}: React.PropsWithChildren<{
  title: string;
  /** Stays in reach under the scrolling content. */
  footer?: React.ReactNode;
  onBack?: () => void;
}>) {
  const router = useRouter();
  const { t: translate } = useLanguage();
  const t = useTheme();
  const menu = title === translate("nav.settings");
  const column = {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  } as const;
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: t.dark ? t.background : "#F1F3FA" }}
    >
      <View
        style={{
          ...column,
          paddingHorizontal: 16,
          paddingTop: 10,
          paddingBottom: 8,
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
        }}
      >
        <Tap
          label={translate("nav.back")}
          onPress={
            onBack ??
            (() =>
              router.canGoBack()
                ? router.back()
                : router.replace(menu ? "/profile" : "/settings"))
          }
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 22,
            backgroundColor: t.card,
            boxShadow: t.dark ? "none" : lift,
          }}
        >
          <Icon name="chevron-left" size={22} color={t.text} />
        </Tap>
        <Txt
          size={menu ? 28 : 20}
          face="display"
          weight="bold"
          accessibilityRole="header"
          numberOfLines={2}
          style={{ flex: 1, ...(menu ? {} : { textAlign: "center" }) }}
        >
          {title}
        </Txt>
        {!menu && <View style={{ width: 44 }} />}
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...column,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 32,
          gap: 24,
        }}
      >
        {children}
      </ScrollView>
      {footer && (
        <View
          style={{
            backgroundColor: t.card,
            borderTopWidth: 1,
            borderColor: t.dark ? "#33456B" : "#E1E6F2",
          }}
        >
          <View
            style={{ ...column, paddingHorizontal: 16, paddingVertical: 12 }}
          >
            {footer}
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
