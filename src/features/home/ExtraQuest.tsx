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
  const prepare = useEffectEvent(() => {
    if (!done) ads.prepareReward();
  });
  useEffect(() => {
    if (!ads.busy) prepare();
  }, [ads.ready, ads.busy]);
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
      style={{ borderRadius: 22, padding: 14, gap: 12 }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View
          style={{
            width: 50,
            height: 50,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: done ? "#0A8F5B" : "#FFC533",
          }}
        >
          <Icon
            name={done ? "check" : "gift"}
            size={25}
            color={done ? "#FFFFFF" : "#4A2C00"}
          />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={17} face="display" weight="bold" color="#FFFFFF">
            {`${t("quests.extra")} · ${t("quests.bonus", { xp: QUEST_BONUS_XP })}`}
          </Txt>
          <Txt size={15} weight="medium" color="#EDE8FF">
            {t("quests.game", {
              game: t(`activity.${activity}`),
              count: EXTRA_QUEST_TARGET,
            })}
          </Txt>
        </View>
      </View>
      {!done && (ads.rewardReady || running) && (
        <Button
          title={t(running ? "rescue.loading" : "rescue.watch")}
          accessibilityLabel={`${t("rescue.watch")}: ${t("quests.extra")}`}
          icon={running ? undefined : "play"}
          variant="mustard"
          disabled={ads.busy || running}
          onPress={() => void open()}
        />
      )}
      {!!message && (
        <Txt accessibilityRole="alert" size={14} color="#FFFFFF">
          {message}
        </Txt>
      )}
    </LinearGradient>
  );
}
