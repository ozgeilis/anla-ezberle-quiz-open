import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View } from "react-native";
import { Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { actionGradients } from "../../theme/palette";
import { JourneyStar } from "../journey/JourneyIcons";
export function LevelUpCard({
  level,
  title,
}: {
  level: number;
  title: string;
}) {
  const { t } = useLanguage();
  return (
    <LinearGradient
      colors={actionGradients.violet}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      testID="level-up"
      accessible
      accessibilityLabel={t("result.levelUp", { level, title })}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 22,
        boxShadow: "0px 6px 14px rgba(60, 32, 170, 0.30)",
      }}
    >
      <View
        style={{
          width: 52,
          height: 52,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={{ position: "absolute" }}>
          <JourneyStar size={58} earned outline="transparent" />
        </View>
        <Txt face="display" size={18} weight="bold" color="#4A2C00">
          {level}
        </Txt>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt face="display" size={19} weight="bold" color="#FFFFFF">
          {t("result.levelUp.title")}
        </Txt>
        <Txt size={14} weight="medium" color="#E9E3FF">
          {t("player.level", { level })} · {title}
        </Txt>
      </View>
    </LinearGradient>
  );
}
