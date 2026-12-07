import React from "react";
import { View, useWindowDimensions } from "react-native";
import { GameIllustration } from "../../components/game/GameIllustration";
import { Icon, Tap, Txt } from "../../components/ui";
import type { IconName } from "../../components/ui/primitives";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
export function HomeActionCard({
  id,
  title,
  label,
  icon,
  value,
  description,
  onPress,
}: {
  id: string;
  title: string;
  label: string;
  icon: IconName;
  value?: string;
  description?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const social = id === "social",
    daily = id === "daily";
  return (
    <Tap fill label={label} onPress={onPress}>
      <View
        testID={`home-card-${id}`}
        style={{
          flex: 1,
          minHeight: daily ? 72 : social ? 104 : 116,
          padding: daily ? 4 : 16,
          borderRadius: 20,
          gap: 6,
          overflow: "hidden",
          backgroundColor: social
            ? theme.violetSurface
            : daily
              ? "transparent"
              : theme.card,
          borderWidth: daily ? 0 : 1,
          borderColor: theme.border,
        }}
      >
        {daily || social ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            {daily && <GameIllustration name="daily" size={48} />}
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <Txt
                size={social ? 18 : 14}
                weight="semibold"
                face={social ? "display" : "body"}
              >
                {title}
              </Txt>
              {description && (
                <Txt size={12} color={theme.muted}>
                  {description}
                </Txt>
              )}
            </View>
            {social ? (
              <GameIllustration
                name="social"
                size={108}
                style={{ height: 78, marginRight: -10 }}
              />
            ) : (
              <Icon name="arrow-right" color={theme.accent} size={16} />
            )}
          </View>
        ) : (
          <>
            <View
              style={{ flexDirection: "row", gap: 6, alignItems: "center" }}
            >
              <Icon name={icon} size={15} color={theme.accent} />
              <Txt size={12} color={theme.muted} style={{ flex: 1 }}>
                {title}
              </Txt>
              <Icon name="arrow-up-right" size={14} color={theme.muted} />
            </View>
            {value !== undefined && (
              <Txt
                size={28}
                face="display"
                weight="semibold"
                style={{ lineHeight: 42 }}
                tabular
              >
                {value}
              </Txt>
            )}
            {description && (
              <Txt size={13} color={theme.muted}>
                {description}
              </Txt>
            )}
          </>
        )}
      </View>
    </Tap>
  );
}
export function HomeBrandCard({
  onPlay,
  onChoose,
}: {
  onPlay: () => void;
  onChoose: () => void;
}) {
  const { t } = useLanguage(),
    theme = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const narrow = width < 360 || fontScale > 1.25;
  return (
    <View testID="home-brand" style={{ gap: 10 }}>
      <View
        style={{
          flexDirection: narrow ? "column" : "row",
          alignItems: narrow ? "stretch" : "center",
          minHeight: narrow ? 0 : 202,
          gap: narrow ? 4 : 0,
        }}
      >
        <View
          style={{
            flex: narrow ? undefined : 1,
            minWidth: 0,
            gap: 10,
            zIndex: 1,
          }}
        >
          <Txt
            size={10}
            weight="bold"
            color={theme.accent}
            style={{ letterSpacing: 1.2 }}
          >
            {t("premium.eyebrow")}
          </Txt>
          <Txt
            size={34}
            face="display"
            weight="semibold"
            accessibilityRole="header"
            style={{ lineHeight: 39, letterSpacing: -0.9 }}
          >
            {t("premium.headline")}
          </Txt>
          <Txt
            size={13}
            color={theme.muted}
            style={{ maxWidth: narrow ? undefined : 180 }}
          >
            {t("premium.detail")}
          </Txt>
        </View>
        <GameIllustration
          name="hero"
          size={narrow ? 160 : 206}
          style={{
            alignSelf: "center",
            marginRight: narrow ? 0 : -14,
            marginLeft: narrow ? 0 : -12,
          }}
        />
      </View>
      <HomePlayButton onPress={onPlay} />
      <Tap
        label={t("home.choose")}
        onPress={onChoose}
        style={{
          minHeight: 44,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Txt size={12} weight="semibold" color={theme.accent}>
          {t("home.choose")} →
        </Txt>
      </Tap>
    </View>
  );
}
export function HomePlayButton({ onPress }: { onPress: () => void }) {
  const { t } = useLanguage(),
    theme = useTheme();
  return (
    <Tap
      label={t("home.play.label")}
      onPress={onPress}
      style={{
        minHeight: 56,
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 16,
        backgroundColor: theme.primary,
        borderBottomWidth: 4,
        borderBottomColor: theme.dark ? "#629B9E" : "#04424A",
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      }}
    >
      <Icon name="play" size={18} color={theme.onPrimary} />
      <Txt
        size={18}
        face="display"
        weight="semibold"
        color={theme.onPrimary}
        style={{ flex: 1, minWidth: 0 }}
      >
        {t("home.play")}
      </Txt>
      <Icon name="arrow-right" size={19} color={theme.onPrimary} />
    </Tap>
  );
}
