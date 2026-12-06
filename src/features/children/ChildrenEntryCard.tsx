import React from "react";
import { View } from "react-native";
import { useChildSafety } from "./ChildSafetyProvider";
import { LinearGradient } from "expo-linear-gradient";
import { Icon, Tap, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
export function ChildrenEntryCard() {
  const { t } = useLanguage();
  const safety = useChildSafety();
  return (
    <Tap
      label={t("premium.kids.open")}
      onPress={() => void safety.enter()}
      style={{
        borderRadius: 24,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#D1DCAB",
      }}
    >
      <LinearGradient
        colors={["#F5EFD6", "#E3EDCC"]}
        style={{
          padding: 20,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
        }}
      >
        <View
          style={{
            width: 52,
            height: 60,
            borderRadius: 18,
            backgroundColor: "#FFFFFFAA",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="sun" size={28} color="#467341" />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt
            size={10}
            weight="bold"
            color="#536535"
            style={{ letterSpacing: 1 }}
          >
            {t("premium.kids.badge")}
          </Txt>
          <Txt size={21} weight="bold" color="#203E32">
            {t("premium.kids")}
          </Txt>
          <Txt size={13} color="#4F654D">
            {t("premium.kids.detail")}
          </Txt>
        </View>
        <Icon name="arrow-right" size={20} color="#355A3E" />
      </LinearGradient>
    </Tap>
  );
}
