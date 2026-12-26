import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { meclisAnswers, meclisStages } from "../../theme/meclis";
import { Shape } from "./parts";
/** The way in from Home and from the social screen. */
export function MeclisCard() {
  const { t } = useLanguage(),
    router = useRouter();
  return (
    <Tap
      label={`${t("meclis.title")}. ${t("meclis.tagline")}`}
      onPress={() => router.push("/meclis")}
      style={{ borderRadius: 26, overflow: "hidden" }}
    >
      <LinearGradient
        testID="meclis-card"
        colors={meclisStages.entry}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          padding: 18,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
        }}
      >
        <View
          aria-hidden
          style={{ width: 76, flexDirection: "row", flexWrap: "wrap", gap: 6 }}
        >
          {meclisAnswers.map((look) => (
            <View
              key={look.shape}
              style={{
                width: 35,
                height: 35,
                borderRadius: 11,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: look.fill,
                borderWidth: 2,
                borderColor: "#FFFFFF",
              }}
            >
              <Shape name={look.shape} size={18} color={look.ink} />
            </View>
          ))}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Txt size={22} face="display" weight="bold" color="#FFFFFF">
            {t("meclis.title")}
          </Txt>
          <Txt size={14} weight="semibold" color="#FFFFFF">
            {t("meclis.tagline")}
          </Txt>
        </View>
        <Icon name="chevron-right" size={26} color="#FFFFFF" />
      </LinearGradient>
    </Tap>
  );
}
