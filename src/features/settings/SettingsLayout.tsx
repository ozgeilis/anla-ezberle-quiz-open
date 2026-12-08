import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Icon, type IconName, Tap, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";

/** A titled group of rows on one surface, separated by hairline dividers. */
export function SettingsGroup({
  title,
  children,
  testID,
}: React.PropsWithChildren<{ title?: string; testID?: string }>) {
  const t = useTheme();
  const rows = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ gap: 8 }} testID={testID}>
      {title && (
        <Txt
          size={17}
          face="display"
          weight="semibold"
          color={t.muted}
          accessibilityRole="header"
          style={{ paddingHorizontal: 4 }}
        >
          {title}
        </Txt>
      )}
      <View
        style={{
          backgroundColor: t.card,
          borderColor: t.border,
          borderWidth: 0,
          borderRadius: 18,
          overflow: "hidden",
        }}
      >
        {rows.map((row, index) => (
          <React.Fragment key={index}>
            {index > 0 && (
              <View
                style={{ height: 1, marginLeft: 56, backgroundColor: t.border }}
              />
            )}
            {row}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

/** Icon · title · optional value · chevron (or a custom trailing control). */
export function SettingRow({
  title,
  subtitle,
  value,
  icon,
  onPress,
  trailing,
  tone = "default",
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  icon: IconName;
  onPress?: () => void;
  trailing?: React.ReactNode;
  tone?: "default" | "danger";
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const { fontScale } = useWindowDimensions();
  // Large text: the value moves under the title so neither is squeezed.
  const stacked = fontScale > 1.35;
  const ink = tone === "danger" ? t.danger : t.text;
  const content = (
    <>
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: tone === "danger" ? t.dangerSurface : t.mintSurface,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon
          name={icon}
          size={17}
          color={tone === "danger" ? t.danger : t.accent}
        />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <Txt size={15} weight="medium" color={ink}>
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
          size={14}
          color={t.muted}
          numberOfLines={1}
          style={{ maxWidth: "45%", textAlign: "right" }}
        >
          {value}
        </Txt>
      )}
      {trailing ??
        (onPress && <Icon name="chevron-right" size={18} color={t.muted} />)}
    </>
  );
  const style = {
    minHeight: 66,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
  };
  return onPress ? (
    <Tap
      label={accessibilityLabel ?? (value ? `${title}, ${value}` : title)}
      onPress={onPress}
      style={style}
    >
      {content}
    </Tap>
  ) : (
    <View style={style}>{content}</View>
  );
}

export function SettingsFrame({
  title,
  children,
}: React.PropsWithChildren<{ title: string }>) {
  const router = useRouter();
  const { t: translate } = useLanguage();
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 12,
          paddingBottom: 8,
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
        }}
      >
        <Tap
          label={translate("nav.back")}
          onPress={() =>
            router.canGoBack()
              ? router.back()
              : router.replace(
                  title === translate("nav.settings")
                    ? "/profile"
                    : "/settings",
                )
          }
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderWidth: 1,
            borderColor: t.border,
            backgroundColor: t.card,
          }}
        >
          <Icon name="chevron-left" color={t.accent} />
        </Tap>
        <Txt
          size={26}
          face="display"
          weight="semibold"
          accessibilityRole="header"
          numberOfLines={2}
          style={{ flex: 1 }}
        >
          {title}
        </Txt>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 16,
          paddingBottom: 32,
          gap: 20,
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
        }}
      >
        {children}
      </ScrollView>
    </View>
  );
}
