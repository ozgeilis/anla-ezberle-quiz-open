import React from "react";
import { View } from "react-native";
import { GameIllustration } from "../../components/game/GameIllustration";
import { Tap, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { useChildSafety } from "./ChildSafetyProvider";
export function ChildrenEntryCard() {
  const { t } = useLanguage(),
    safety = useChildSafety();
  return (
    <Tap
      label={t("premium.kids.open")}
      onPress={() => void safety.enter()}
      style={{
        backgroundColor: "#F3E9CD",
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Txt size={20} face="display" weight="semibold" color="#283F38">
          {t("premium.kids")}
        </Txt>
        <Txt size={12} color="#665E47">
          {t("premium.kids.detail")}
        </Txt>
      </View>
      <GameIllustration
        name="children"
        size={110}
        style={{ height: 80, marginRight: -10 }}
      />
    </Tap>
  );
}
