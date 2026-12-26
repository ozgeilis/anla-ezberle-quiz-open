import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import { freeActivities } from "../../domain/journey/activities";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import { activityLook } from "../journey/ActivityAnswer";
const tones = {
  word: "violet",
  blank: "coral",
  truefalse: "blue",
  puzzle: "teal",
} as const;
/** Four games that draw on the whole bank, free to play at any time. */
export function HomeGames() {
  const { t } = useLanguage(),
    { start } = useGameLibrary(),
    router = useRouter(),
    theme = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <Txt size={21} face="display" weight="bold" accessibilityRole="header">
        {t("home.games")}
      </Txt>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {freeActivities.map((activity) => {
          const tile = homeTile(tones[activity], theme.dark),
            look = activityLook[activity];
          return (
            <View key={activity} style={{ flex: 1, minWidth: 0 }}>
              <Tap
                label={t(`activity.${activity}`)}
                onPress={() => {
                  if (
                    start("mixed", undefined, undefined, undefined, undefined, {
                      activity,
                    })
                  )
                    router.push("/quiz");
                }}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  paddingHorizontal: 4,
                  gap: 8,
                  alignItems: "center",
                  borderRadius: 20,
                  borderWidth: 1.5,
                  borderColor: tile.edge,
                  backgroundColor: tile.fill,
                }}
              >
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: look.color,
                    boxShadow: "0px 4px 8px rgba(20, 24, 70, 0.22)",
                  }}
                >
                  <Icon name={look.icon} size={23} color="#FFFFFF" />
                </View>
                <Txt
                  size={12}
                  weight="bold"
                  maxFontSizeMultiplier={1.2}
                  color={tile.ink}
                  style={{ textAlign: "center", lineHeight: 16 }}
                >
                  {t(`activity.${activity}`)}
                </Txt>
              </Tap>
            </View>
          );
        })}
      </View>
    </View>
  );
}
