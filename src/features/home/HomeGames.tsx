import { useRouter } from "expo-router";
import React from "react";
import { View, useWindowDimensions } from "react-native";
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
/** Four games that draw on the whole bank, with no subject to choose. */
export function HomeGames() {
  const { t } = useLanguage(),
    { start } = useGameLibrary(),
    router = useRouter(),
    theme = useTheme(),
    { fontScale } = useWindowDimensions();
  return (
    <View style={{ gap: 12 }}>
      <Txt size={21} face="display" weight="bold" accessibilityRole="header">
        {t("home.games")}
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {freeActivities.map((activity) => {
          const tile = homeTile(tones[activity], theme.dark),
            look = activityLook[activity];
          return (
            <View
              key={activity}
              style={{
                flexBasis: fontScale > 1.25 ? "100%" : "44%",
                flexGrow: 1,
                minWidth: 0,
              }}
            >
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
                  minHeight: 128,
                  padding: 14,
                  gap: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 24,
                  borderWidth: 1.5,
                  borderColor: tile.edge,
                  backgroundColor: tile.fill,
                }}
              >
                <View
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: look.color,
                    boxShadow: "0px 4px 8px rgba(20, 24, 70, 0.22)",
                  }}
                >
                  <Icon name={look.icon} size={27} color="#FFFFFF" />
                </View>
                <Txt
                  size={16}
                  weight="bold"
                  color={tile.ink}
                  style={{ textAlign: "center" }}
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
