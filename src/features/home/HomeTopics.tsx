import React from "react";
import { View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import {
  GameIllustration,
  type GameArtId,
} from "../../components/game/GameIllustration";
import { Tap, Txt, TextAction } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
const topics = [
  ["quran_dualar", "quran"],
  ["siyer_sahabe", "siyer"],
  ["fikih", "fikih"],
  ["tarih_medeniyet", "history"],
] as const;
export function HomeTopics() {
  const { t } = useLanguage(),
    router = useRouter(),
    theme = useTheme();
  const { fontScale } = useWindowDimensions();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Txt
          size={19}
          face="display"
          weight="semibold"
          accessibilityRole="header"
          style={{ flex: 1 }}
        >
          {t("premium.categories")}
        </Txt>
        <TextAction
          title={t("premium.all")}
          onPress={() => router.push("/categories")}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        {topics.map(([id, art]) => (
          <View
            key={id}
            style={{
              flexBasis: fontScale > 1.25 ? "46%" : "22%",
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
              style={{ alignItems: "center", gap: 5, paddingVertical: 4 }}
            >
              <GameIllustration name={art as GameArtId} size={68} />
              <Txt
                size={11}
                weight="semibold"
                color={theme.text}
                style={{ textAlign: "center" }}
              >
                {t(`premium.topic.${id}`)}
              </Txt>
            </Tap>
          </View>
        ))}
      </View>
    </View>
  );
}
