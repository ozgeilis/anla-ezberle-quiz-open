import { useLanguage } from "../../localization/LanguageProvider";
import {
  localizedPlayerTitle,
  presentResultText,
} from "../../localization/result-presentation";
import { leaveResults } from "../ads/roundCompletion";
import { useSound } from "../audio/SoundProvider";
import React, { useEffect, useState } from "react";
import { Platform, Share, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Chip, Dialog, TextAction, Txt } from "../../components/ui";
import { resultPresentation } from "../results/presentation";
import { ResultExperience } from "../results/ResultExperience";
import { formatTime, stats } from "../../domain/game/engine";
import { progress } from "../../domain/scoring/progress";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { useAds } from "../ads/AdProvider";

export function ResultsScreen() {
  const { language, t } = useLanguage();
  const router = useRouter();
  const { data, result, start, saving, saveResult } = useGame();
  const { play } = useSound();
  const ads = useAds();
  const theme = useTheme();
  const [shareOpen, setShareOpen] = useState(false),
    [optionsOpen, setOptionsOpen] = useState(false),
    [shareMessage, setShareMessage] = useState("");
  useEffect(() => {
    if (result)
      play(
        stats(result).correct === result.questionIds.length
          ? "perfect"
          : "completed",
        `result:${result.id}`,
      );
  }, [result, play]);
  const home = () => {
    router.dismissAll();
    router.replace("/");
  };
  if (!result)
    return (
      <View style={{ padding: 24, flex: 1, justifyContent: "center", gap: 20 }}>
        <Txt size={25} weight="heavy">
          {t("result.empty.title")}
        </Txt>
        <Txt>{t("result.empty.detail")}</Txt>
        <Button
          title={t("result.history")}
          onPress={() => router.replace("/ranking")}
        />
        <Button
          title={t("result.home.empty")}
          variant="outline"
          onPress={home}
        />
      </View>
    );
  const appearance = resultPresentation(
    stats(result).correct,
    result.questionIds.length,
  );
  const summary = stats(result),
    total = result.questionIds.length;
  const savedIndex = data.games.findIndex((g) => g.id === result.id),
    saved = savedIndex >= 0;
  const previous =
    savedIndex < 0 ? data.games : data.games.slice(0, savedIndex);
  const awardedXp = Math.max(
    0,
    progress(saved ? data.games : [...data.games, result]).xp -
      progress(previous).xp,
  );
  const levelUp =
    saved && progress(data.games).level > progress(previous).level;
  const repeatedSet = awardedXp === 0 && summary.correct > 0;
  const isRecord = saved && summary.score > progress(previous).best;
  const message = t("result.share.message", {
    app: t("app.title"),
    score: summary.score,
    correct: summary.correct,
    total,
    time: formatTime(summary.seconds),
  });
  const replay = () => {
    const started = start(
      result.mode === "daily" ? "mixed" : result.mode,
      result.focus,
      result.difficulty,
      result.learningTopic,
      result.stage,
      { playCategory: result.playCategory, quickPlay: result.quickPlay },
    );
    if (started) router.replace("/quiz");
    else
      router.replace({
        pathname: "/categories",
        params: {
          ...(result.playCategory ? { playCategory: result.playCategory } : {}),
          ...(result.learningTopic
            ? { topic: result.learningTopic }
            : { category: result.focus ?? "mixed" }),
          ...(result.stage ? { stage: result.stage } : {}),
          ...(result.difficulty ? { difficulty: result.difficulty } : {}),
        },
      });
  };
  const exit = (navigate: () => void) =>
    leaveResults(
      Platform.OS,
      result.id,
      navigate,
      ads.transition,
      ads.roundEndPlacement,
    );
  const doShare = async () => {
    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(message);
        setShareMessage("Skor bilgisi panoya kopyalandı.");
      } else {
        await Share.share({ message });
        setShareMessage("Paylaşım penceresi açıldı.");
      }
    } catch {
      setShareMessage(
        "Paylaşım tamamlanamadı. Aşağıdaki metni seçip kopyalayabilirsin.",
      );
    }
  };
  return (
    <>
      <ResultExperience
        key={result.id}
        correct={summary.correct}
        total={total}
        wrong={summary.wrong}
        unanswered={summary.unanswered}
        seconds={formatTime(summary.seconds)}
        score={summary.score}
        xp={awardedXp}
        isRecord={isRecord}
        onHome={home}
      >
        {levelUp && (
          <Chip icon="star">
            {t("result.levelUp", {
              level: progress(data.games).level,
              title: localizedPlayerTitle(progress(data.games).level, language),
            })}
          </Chip>
        )}
        {result.stage && (
          <Chip icon="award">
            {t("result.stage", { title: t(`stage.${result.stage}`) })}
          </Chip>
        )}
        {repeatedSet && (
          <Txt size={11} color="#D9F3E9">
            {t("result.repeat")}
          </Txt>
        )}
        {!saved && !saving && (
          <Button
            title={t("result.retrySave")}
            icon="save"
            variant="outline"
            onPress={() => void saveResult()}
          />
        )}
        <Button
          title={t("result.replay")}
          variant={
            appearance.tier === "steady"
              ? "mustard"
              : appearance.tier === "beginning"
                ? "orange"
                : "green"
          }
          icon="play"
          disabled={saving || !saved}
          onPress={() => exit(replay)}
        />
        <Button
          title={t("result.home")}
          icon="home"
          variant="outline"
          onPress={() => exit(home)}
        />
        <Txt
          accessibilityLiveRegion="polite"
          size={11}
          color="#D0E8DF"
          style={{ textAlign: "center" }}
        >
          {saving
            ? t("result.saving")
            : saved
              ? t("result.saved")
              : t("result.notSaved")}
        </Txt>
        <TextAction
          color="#D9F3E9"
          title={t("result.review")}
          onPress={() => router.push("/results/review")}
        />
        <TextAction
          color="#D9F3E9"
          title={t("result.more")}
          onPress={() => setOptionsOpen(true)}
        />
      </ResultExperience>
      <Dialog
        visible={optionsOpen}
        title={t("result.actions")}
        onClose={() => setOptionsOpen(false)}
      >
        <Button
          title={t("result.share")}
          icon="share-2"
          onPress={() => {
            setOptionsOpen(false);
            setShareOpen(true);
          }}
        />
        <Button
          title={t("result.ranking")}
          variant="outline"
          onPress={() => {
            setOptionsOpen(false);
            router.push("/ranking");
          }}
        />
        <Button
          title={t("result.challenge")}
          variant="outline"
          onPress={() => {
            setOptionsOpen(false);
            router.push("/online/players");
          }}
        />
      </Dialog>
      <Dialog
        visible={shareOpen}
        title={t("result.share.title")}
        onClose={() => setShareOpen(false)}
      >
        <Txt selectable>{message}</Txt>
        <Txt size={12} color={theme.muted}>
          {t("result.share.detail")}
        </Txt>
        <Button
          title={
            Platform.OS === "web"
              ? t("result.share.copy")
              : t("result.share.open")
          }
          icon="share-2"
          onPress={() => void doShare()}
        />
        {!!shareMessage && (
          <Txt accessibilityLiveRegion="polite">
            {presentResultText(language, shareMessage)}
          </Txt>
        )}
      </Dialog>
    </>
  );
}
