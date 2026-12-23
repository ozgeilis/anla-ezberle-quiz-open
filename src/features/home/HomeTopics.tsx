import React from "react";
import { View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import {
  GameIllustration,
  type GameArtId,
} from "../../components/game/GameIllustration";
import { Icon, Tap, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
const topics = [
  ["quran_dualar", "quran", "teal"],
  ["siyer_sahabe", "siyer", "coral"],
  ["fikih", "fikih", "blue"],
  ["tarih_medeniyet", "history", "violet"],
] as const;
export function HomeTopics() {
  const { t } = useLanguage(),
    router = useRouter(),
    theme = useTheme();
  const { fontScale } = useWindowDimensions();
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Txt
          size={21}
          face="display"
          weight="bold"
          accessibilityRole="header"
          style={{ flex: 1 }}
        >
          {t("premium.categories")}
        </Txt>
        <Tap
          label={t("home.choose")}
          onPress={() => router.push("/categories")}
          style={{ flexDirection: "row", alignItems: "center", gap: 3 }}
        >
          <Txt size={14} weight="bold" color={theme.accent}>
            {t("premium.all")}
          </Txt>
          <Icon name="chevron-right" size={18} color={theme.accent} />
        </Tap>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {topics.map(([id, art, tone]) => {
          const tile = homeTile(tone, theme.dark);
          return (
            <View
              key={id}
              style={{
                flexBasis: fontScale > 1.25 ? "100%" : "44%",
                flexGrow: 1,
                minWidth: 0,
              }}
            >
              <Tap
                label={t(`premium.topic.${id}`)}
                onPress={() =>
                  router.push({
                    pathname: "/prepare",
                    params: { playCategory: id },
                  })
                }
                style={{
                  minHeight: 128,
                  padding: 12,
                  gap: 6,
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 22,
                  borderWidth: 1.5,
                  borderColor: tile.edge,
                  backgroundColor: tile.fill,
                }}
              >
                <GameIllustration name={art as GameArtId} size={76} />
                <Txt
                  size={14}
                  weight="bold"
                  color={tile.ink}
                  style={{ textAlign: "center" }}
                >
                  {t(`premium.topic.${id}`)}
                </Txt>
              </Tap>
            </View>
          );
        })}
      </View>
    </View>
  );
}
