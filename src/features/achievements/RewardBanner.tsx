import { badgeCopy } from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useEffect, useState } from "react";
import { Animated, Platform, View } from "react-native";
import { Tap, Txt, useReducedMotion } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useAchievements } from "./AchievementProvider";
import { BadgeArt } from "./BadgeArt";
export function RewardBanner() {
  const { t: tr, language } = useLanguage();
  const { reward, dismiss } = useAchievements(),
    theme = useTheme(),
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
        padding: 8,
        backgroundColor: theme.goldSurface,
      }}
    >
      <Tap
        label={tr("badges.reward.close")}
        onPress={dismiss}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          padding: 8,
        }}
      >
        <BadgeArt badge={reward[0]} earned size={55} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt
            accessibilityLiveRegion="polite"
            weight="heavy"
            color={theme.goldInk}
          >
            {tr("badges.reward.new", {
              title: badgeCopy(reward[0], language).title,
            })}
            {reward.length > 1 ? ` +${reward.length - 1}` : ""}
          </Txt>
          <Txt size={12} color={theme.text}>
            {badgeCopy(reward[0], language).description}{" "}
            {tr("badges.reward.added")}
          </Txt>
        </View>
      </Tap>
    </Animated.View>
  );
}
