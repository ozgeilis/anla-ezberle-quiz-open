import { badgeCopy } from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useEffect, useState } from "react";
import { Animated, Platform, View } from "react-native";
import { Tap, Txt, useReducedMotion } from "../../components/ui";
import { LinearGradient } from "expo-linear-gradient";
import { actionGradients } from "../../theme/palette";
import { useAchievements } from "./AchievementProvider";
import { BadgeArt } from "./BadgeArt";
export function RewardBanner() {
  const { t: tr, language } = useLanguage();
  const { reward, dismiss } = useAchievements(),
    reduced = useReducedMotion(),
    [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!reward.length) return;
    if (!reduced) {
      scale.setValue(0.94);
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: Platform.OS !== "web",
        speed: 22,
        bounciness: 3,
      }).start();
    }
    const timer = setTimeout(dismiss, 4500);
    return () => {
      clearTimeout(timer);
      scale.stopAnimation();
    };
  }, [reward, reduced, scale, dismiss]);
  if (!reward[0]) return null;
  return (
    <Animated.View
      style={{
        transform: [{ scale: reduced ? 1 : scale }],
        marginHorizontal: 12,
        marginVertical: 8,
        borderRadius: 22,
        overflow: "hidden",
        boxShadow: "0px 8px 18px rgba(60, 32, 170, 0.35)",
      }}
    >
      <LinearGradient
        colors={actionGradients.violet}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />
      <Tap
        label={tr("badges.reward.close")}
        onPress={dismiss}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
        }}
      >
        <View
          style={{
            width: 54,
            height: 54,
            borderRadius: 27,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFFFFF",
          }}
        >
          <BadgeArt
            badge={{ ...reward[0], tier: undefined }}
            earned
            size={42}
          />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Txt
            accessibilityLiveRegion="polite"
            size={16}
            weight="heavy"
            color="#FFFFFF"
          >
            {tr("badges.reward.new", {
              title: badgeCopy(reward[0], language).title,
            })}
            {reward.length > 1 ? ` +${reward.length - 1}` : ""}
          </Txt>
          <Txt size={13} color="#E9E3FF">
            {badgeCopy(reward[0], language).description}
          </Txt>
        </View>
      </Tap>
    </Animated.View>
  );
}
