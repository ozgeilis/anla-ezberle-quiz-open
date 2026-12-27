import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useEffectEvent, useState } from "react";
import { View } from "react-native";
import { Button, Icon, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { actionGradients } from "../../theme/palette";
import { NEXT_AD_WAIT_MS, useAds } from "../ads/AdProvider";
import { LAST_CHANCE_ADS, lastChanceOffer } from "./lastChanceAds";
/** Optional and user-started. No ad available means the chance is simply free. */
export function LastChanceCard() {
  const { t } = useLanguage(),
    router = useRouter(),
    ads = useAds();
  const [message, setMessage] = useState("");
  const [watched, setWatched] = useState(0),
    [started, setStarted] = useState(false),
    [running, setRunning] = useState(false),
    [waitedOut, setWaitedOut] = useState(false);
  const left = LAST_CHANCE_ADS - watched;
  const offer = lastChanceOffer({
    watched,
    started,
    ready: ads.rewardReady,
    waitedOut: waitedOut || ads.rewardFailed,
  });
  const prepare = useEffectEvent(() => ads.prepareReward());
  useEffect(() => {
    if (!ads.busy) prepare();
  }, [ads.ready, ads.busy]);
  useEffect(() => {
    if (offer !== "loading" || ads.busy) return;
    const timer = setTimeout(() => setWaitedOut(true), NEXT_AD_WAIT_MS);
    return () => clearTimeout(timer);
  }, [offer, ads.busy]);
  const open = async () => {
    setMessage("");
    if (offer === "free") return router.push("/last-chance");
    // Set first, so the free button never flashes while the next ad loads.
    setStarted(true);
    setRunning(true);
    setWaitedOut(false);
    const result = await ads.showRewards(left);
    setRunning(false);
    setWatched(watched + result.watched);
    if (result.outcome === "dismissed")
      return setMessage(t("rescue.dismissed"));
    router.push("/last-chance");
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
          {offer === "watch" && (
            <Txt size={14} weight="medium" color="#EDE8FF">
              {t(left === 1 ? "rescue.terms.one" : "rescue.terms", {
                count: left,
              })}
            </Txt>
          )}
        </View>
      </View>
      <Button
        title={t(`rescue.${running ? "loading" : offer}`)}
        icon={offer === "watch" && !running ? "play" : undefined}
        variant="mustard"
        disabled={ads.busy || offer === "loading"}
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
