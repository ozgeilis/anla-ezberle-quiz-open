import { JOURNEY_SIZE } from "../../domain/journey/catalog";
import { journeyGameStars } from "../../domain/journey/progress";
import { useLanguage } from "../../localization/LanguageProvider";
import {
  localizedPlayerTitle,
  presentResultText,
} from "../../localization/result-presentation";
import { leaveResults } from "../ads/roundCompletion";
import { useSound } from "../audio/SoundProvider";
import React, { useEffect, useRef, useState, type ComponentRef } from "react";
import { Platform, Share, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Button, Chip, Dialog, TextAction, Txt } from "../../components/ui";
import { canRescue } from "../../domain/journey/rescue";
import { NotificationPermission } from "../reminders/NotificationPermission";
import { LastChanceCard } from "../journey/LastChanceCard";
import { LevelUpCard } from "../results/LevelUpCard";
import { ResultExperience } from "../results/ResultExperience";
import { ShareCard } from "../results/ShareCard";
import { shareImage } from "../results/shareImage";
import { formatTime, stats } from "../../domain/game/engine";
import { getLevelProgress } from "../../domain/scoring/levels";
import { progress } from "../../domain/scoring/progress";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { useAds } from "../ads/AdProvider";

export function ResultsScreen() {
  const { language, locale, t } = useLanguage();
  const { width } = useWindowDimensions();
  const card = useRef<ComponentRef<typeof View>>(null);
  const [sharing, setSharing] = useState(false);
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
  const best = progress(previous).best;
  // The very first round has nothing to beat yet.
  const isRecord = saved && best > 0 && summary.score > best;
  const reached = getLevelProgress(
    progress(saved ? data.games : [...data.games, result]).xp,
  );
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
      {
        playCategory: result.playCategory,
        quickPlay: result.quickPlay,
        journeyStage: result.journey?.stage,
        activity: result.activity,
      },
    );
    if (started) router.replace("/quiz");
    else router.replace("/");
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
    if (sharing) return;
    setSharing(true);
    setShareMessage("");
    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(message);
        setShareMessage("Skor bilgisi panoya kopyalandı.");
      } else {
        const shown = await shareImage(card, t("result.share.title")).catch(
          () => false,
        );
        // Without the picture the words still arrive.
        if (!shown) await Share.share({ message });
      }
    } catch {
      setShareMessage(
        "Paylaşım tamamlanamadı. Aşağıdaki metni seçip kopyalayabilirsin.",
      );
    } finally {
      setSharing(false);
    }
  };
  return (
    <>
      <ResultExperience
        key={result.id}
        journeyStage={result.journey?.stage}
        journeyStars={result.journey ? journeyGameStars(result) : 0}
        correct={summary.correct}
        total={total}
        wrong={summary.wrong}
        unanswered={summary.unanswered}
        seconds={formatTime(summary.seconds)}
        score={summary.score}
        xp={awardedXp}
        isRecord={isRecord}
        nextLevel={
          reached.atMax
            ? undefined
            : {
                level: reached.level + 1,
                xp: reached.nextLevelXp,
                percent: reached.levelPercent,
              }
        }
        onHome={home}
        onShare={() => setShareOpen(true)}
      >
        {result.journey && saved && !saving && canRescue(result) && (
          <LastChanceCard />
        )}
        {levelUp && (
          <LevelUpCard
            level={progress(data.games).level}
            title={localizedPlayerTitle(progress(data.games).level, language)}
          />
        )}
        {saved && !saving && !canRescue(result) && <NotificationPermission />}
        {result.stage && (
          <Chip icon="award">
            {t("result.stage", { title: t(`stage.${result.stage}`) })}
          </Chip>
        )}
        {repeatedSet && (
          <Txt size={13} color={theme.muted}>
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
        {result.journey &&
          saved &&
          journeyGameStars(result) > 0 &&
          result.journey.stage < JOURNEY_SIZE && (
            <Button
              title={t("journey.next")}
              trailing="arrow-right"
              disabled={saving}
              onPress={() => {
                // The map opens the lock; the player then steps in from there.
                const next = result.journey!.stage + 1;
                router.dismissAll();
                router.replace({
                  pathname: "/journey",
                  params: { next: String(next), from: result.id },
                });
              }}
            />
          )}
        <Button
          title={t(result.journey ? "journey.retry" : "result.replay")}
          variant={
            result.journey &&
            (journeyGameStars(result) > 0 || canRescue(result))
              ? "outline"
              : "mustard"
          }
          icon={result.journey ? "rotate-ccw" : "play"}
          disabled={saving || !saved}
          onPress={() => exit(replay)}
        />
        {summary.correct < total && (
          <Button
            title={t("result.review")}
            icon="search"
            variant="outline"
            onPress={() => router.push("/results/review")}
          />
        )}
        <Button
          title={t("result.home")}
          icon="home"
          variant="outline"
          onPress={() => exit(home)}
        />
        <Txt
          accessibilityLiveRegion="polite"
          size={13}
          color={theme.muted}
          style={{ textAlign: "center" }}
        >
          {saving
            ? t("result.saving")
            : saved
              ? t("result.saved")
              : t("result.notSaved")}
        </Txt>
        <TextAction
          color={theme.muted}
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
        <View
          style={{ alignItems: "center", borderRadius: 18, overflow: "hidden" }}
        >
          <ShareCard
            ref={card}
            width={Math.min(360, width - 72)}
            correct={summary.correct}
            total={total}
            score={summary.score.toLocaleString(locale)}
            time={formatTime(summary.seconds)}
            stage={result.journey?.stage}
            stars={result.journey ? journeyGameStars(result) : 0}
            isRecord={isRecord}
          />
        </View>
        {/* The picture says it all; the words are there when it cannot go. */}
        {(Platform.OS === "web" || !!shareMessage) && (
          <Txt selectable>{message}</Txt>
        )}
        <Txt size={12} color={theme.muted}>
          {t("result.share.detail")}
        </Txt>
        <Button
          title={
            Platform.OS === "web" ? t("result.share.copy") : t("result.share")
          }
          icon="share-2"
          disabled={sharing}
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
