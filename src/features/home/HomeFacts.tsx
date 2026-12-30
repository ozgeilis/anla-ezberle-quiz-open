import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
import { Icon, Tap, Txt, type IconName } from "../../components/ui";
import { stats, type GameRecord } from "../../domain/game/engine";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
import type { HomeSize } from "./size";
import { useAchievements } from "../achievements/AchievementProvider";

/** Latest score, badges and the rules, in one slim line. */
export function HomeFacts({
  last,
  room,
  onHelp,
}: {
  last: GameRecord | undefined;
  room: HomeSize;
  onHelp: () => void;
}) {
  const { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter(),
    { badges } = useAchievements();
  const facts: {
    id: string;
    icon: IconName;
    title: string;
    value?: string;
    label: string;
    onPress: () => void;
  }[] = [
    {
      id: "score",
      icon: "target",
      title: t("home.score"),
      value: last ? String(stats(last).score) : "—",
      label: t("home.score.label"),
      onPress: () =>
        router.push({ pathname: "/ranking", params: { section: "personal" } }),
    },
    {
      id: "badges",
      icon: "award",
      title: t("nav.badges"),
      value: `${badges.filter((b) => b.earned).length} / ${badges.length}`,
      label: t("home.badges.label"),
      onPress: () => router.push("/achievements"),
    },
    {
      id: "help",
      icon: "help-circle",
      title: t("home.help"),
      label: t("home.help"),
      onPress: onHelp,
    },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {facts.map((fact) => (
        <View
          key={fact.id}
          testID={`home-card-${fact.id}`}
          style={{ flex: 1, minWidth: 0 }}
        >
          <Tap
            fill
            label={fact.value ? `${fact.label}: ${fact.value}` : fact.label}
            onPress={fact.onPress}
            style={{
              flex: 1,
              minHeight: { small: 36, medium: 42, large: 46 }[room],
              paddingHorizontal: 6,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: theme.border,
              backgroundColor: theme.card,
            }}
          >
            <Icon name={fact.icon} size={16} color={theme.accent} />
            <View style={{ flexShrink: 1, minWidth: 0 }}>
              <Txt
                size={11}
                weight={fact.value ? "medium" : "bold"}
                color={fact.value ? theme.muted : theme.text}
                maxFontSizeMultiplier={1.15}
                numberOfLines={fact.value ? 1 : 2}
                style={{ lineHeight: 13 }}
              >
                {fact.title}
              </Txt>
              {!!fact.value && (
                <Txt
                  size={13}
                  weight="heavy"
                  maxFontSizeMultiplier={1.15}
                  numberOfLines={1}
                  tabular
                  style={{ lineHeight: 16 }}
                >
                  {fact.value}
                </Txt>
              )}
            </View>
          </Tap>
        </View>
      ))}
    </View>
  );
}
