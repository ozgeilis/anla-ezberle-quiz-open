import React, { useEffect, useEffectEvent, useState } from "react";
import { View } from "react-native";
import { Button, Icon, Txt } from "../../components/ui";
import type { QuestionClock } from "../../domain/game/question-clock";
import { useLanguage } from "../../localization/LanguageProvider";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import { useAds } from "../ads/AdProvider";
/** Optional help for one ad. Without a ready ad there is simply no offer. */
export function HintCard({
  kind,
  clock,
  onEarned,
}: {
  kind: "options" | "letters";
  clock: QuestionClock | null;
  onEarned: () => void;
}) {
  const { t } = useLanguage(),
    ads = useAds(),
    theme = useTheme();
  const [running, setRunning] = useState(false),
    [message, setMessage] = useState("");
  const prepare = useEffectEvent(() => ads.prepareReward());
  useEffect(() => {
    if (!ads.busy) prepare();
  }, [ads.ready, ads.busy]);
  if (!clock || (!ads.rewardReady && !running && !message)) return null;
  const tile = homeTile("gold", theme.dark);
  const watch = async () => {
    if (running || clock.expired()) return;
    setRunning(true);
    setMessage("");
    // The question waits behind the ad with exactly the time it had left.
    clock.hold();
    try {
      const { watched, outcome } = await ads.showRewards(1);
      if (watched) onEarned();
      else
        setMessage(
          t(outcome === "dismissed" ? "hint.dismissed" : "hint.unavailable"),
        );
    } finally {
      clock.release();
      setRunning(false);
    }
  };
  return (
    <View
      testID="hint-card"
      style={{
        marginTop: 18,
        padding: 12,
        gap: 8,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: tile.edge,
        backgroundColor: tile.fill,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Icon name="zap" size={22} color={tile.ink} />
        <Txt
          size={15}
          weight="bold"
          color={tile.ink}
          style={{ flexGrow: 1, flexShrink: 1, flexBasis: 120 }}
        >
          {t(`hint.${kind}`)}
        </Txt>
        {(ads.rewardReady || running) && (
          <Button
            compact
            title={t(running ? "rescue.loading" : "rescue.watch")}
            accessibilityLabel={`${t("rescue.watch")}: ${t(`hint.${kind}`)}`}
            icon={running ? undefined : "play"}
            variant="mustard"
            disabled={ads.busy || running}
            onPress={() => void watch()}
          />
        )}
      </View>
      {!!message && (
        <Txt accessibilityRole="alert" size={13} color={tile.ink}>
          {message}
        </Txt>
      )}
    </View>
  );
}
