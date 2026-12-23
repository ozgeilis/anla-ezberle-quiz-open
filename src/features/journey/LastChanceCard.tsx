import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useEffectEvent, useState } from "react";
import { View } from "react-native";
import { Button, Icon, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { actionGradients } from "../../theme/palette";
import { useAds } from "../ads/AdProvider";
/** Optional and user-started. No ad available means the chance is simply free. */
export function LastChanceCard() {
  const { t } = useLanguage(),
    router = useRouter(),
    ads = useAds();
  const [message, setMessage] = useState("");
  const prepare = useEffectEvent(() => ads.prepareReward());
  useEffect(() => {
    if (!ads.busy) prepare();
  }, [ads.ready, ads.busy]);
  const open = async () => {
    setMessage("");
    const outcome = await ads.showReward();
    if (outcome === "dismissed") setMessage(t("rescue.dismissed"));
    else router.push("/last-chance");
  };
  return (
    <LinearGradient
      testID="last-chance-card"
      colors={actionGradients.violet}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        padding: 18,
        gap: 14,
        borderRadius: 26,
        boxShadow: "0px 8px 18px rgba(60, 32, 170, 0.35)",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFC533",
          }}
        >
          <Icon name="zap" size={27} color="#4A2C00" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt face="display" size={21} weight="bold" color="#FFFFFF">
            {t("rescue.title")}
          </Txt>
          <Txt size={15} weight="medium" color="#EDE8FF">
            {t("rescue.detail")}
          </Txt>
        </View>
      </View>
      <Button
        title={t(ads.rewardReady ? "rescue.watch" : "rescue.free")}
        icon={ads.rewardReady ? "play" : undefined}
        variant="mustard"
        disabled={ads.busy}
        onPress={open}
      />
      {!!message && (
        <Txt accessibilityRole="alert" size={14} color="#FFFFFF">
          {message}
        </Txt>
      )}
    </LinearGradient>
  );
}
