import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useEffectEvent, useState } from "react";
import { View } from "react-native";
import { Button, Icon, Txt } from "../../components/ui";
import {
  EXTRA_QUEST_TARGET,
  extraQuestDays,
  extraQuestGame,
  QUEST_BONUS_XP,
  questDay,
} from "../../domain/scoring/quests";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { actionGradients } from "../../theme/palette";
import { useAds } from "../ads/AdProvider";
/** A fourth goal, opened with an ad. No ad, no card: nothing is ever locked. */
export function ExtraQuest({ day }: { day: number }) {
  const { t } = useLanguage(),
    { data, start } = useGameLibrary(),
    ads = useAds(),
    router = useRouter();
  const [running, setRunning] = useState(false),
    [message, setMessage] = useState("");
  const done = extraQuestDays(data.games).some((x) => x.day === day);
  // Most visits end before the first round; an ad requested then is wasted.
  const played = data.games.some((g) => questDay(g.completedAt) === day);
  const prepare = useEffectEvent(() => {
    if (!done && played) ads.prepareReward();
  });
  useEffect(() => {
    if (!ads.busy) prepare();
  }, [ads.ready, ads.busy, played]);
  if (!done && !ads.rewardReady && !running && !message) return null;
  const activity = extraQuestGame(day);
  const open = async () => {
    if (running) return;
    setRunning(true);
    setMessage("");
    const { watched, outcome } = await ads.showRewards(1);
    setRunning(false);
    if (!watched)
      return setMessage(
        t(outcome === "dismissed" ? "hint.dismissed" : "hint.unavailable"),
      );
    if (
      start("mixed", undefined, undefined, undefined, undefined, {
        activity,
        extraQuest: true,
      })
    )
      router.push("/quiz");
  };
  return (
    <LinearGradient
      testID="extra-quest"
      colors={actionGradients.violet}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        minHeight: 46,
        borderRadius: 16,
        paddingHorizontal: 8,
        paddingVertical: 2,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 9,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: done ? "#0A8F5B" : "#FFC533",
        }}
      >
        <Icon
          name={done ? "check" : "gift"}
          size={15}
          color={done ? "#FFFFFF" : "#4A2C00"}
        />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt
          size={13}
          face="display"
          weight="bold"
          color="#FFFFFF"
          numberOfLines={1}
          maxFontSizeMultiplier={1.15}
        >
          {`${t("quests.extra")} · ${t("quests.bonus", { xp: QUEST_BONUS_XP })}`}
        </Txt>
        <Txt
          size={11}
          weight="medium"
          color="#EDE8FF"
          numberOfLines={message ? 2 : 1}
          maxFontSizeMultiplier={1.15}
          accessibilityRole={message ? "alert" : undefined}
          style={{ lineHeight: 13 }}
        >
          {message ||
            t("quests.game", {
              game: t(`activity.${activity}`),
              count: EXTRA_QUEST_TARGET,
            })}
        </Txt>
      </View>
      {!done && (ads.rewardReady || running) && (
        <Button
          title={t("rescue.watch")}
          accessibilityLabel={`${t("rescue.watch")}: ${t("quests.extra")}`}
          variant="mustard"
          compact
          disabled={ads.busy || running}
          onPress={() => void open()}
        />
      )}
    </LinearGradient>
  );
}
