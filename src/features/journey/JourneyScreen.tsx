import { LinearGradient } from "expo-linear-gradient";
import React, {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { Animated, ScrollView, View, useWindowDimensions } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import {
  Button,
  Dialog,
  Icon,
  Tap,
  Txt,
  useReducedMotion,
} from "../../components/ui";
import {
  CHAPTER_SIZE,
  JOURNEY_SIZE,
  journeyStage,
} from "../../domain/journey/catalog";
import {
  chestEarned,
  chestHints,
  chestOpened,
  chestPlace,
  waitingChest,
} from "../../domain/journey/chests";
import { justUnlocked, journeyProgress } from "../../domain/journey/progress";
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  chapterOf,
  stageStop,
  trailStops,
} from "../../domain/journey/trail";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { stageActivity } from "../../domain/journey/activities";
import { ActivityPill } from "./ActivityPill";
import { activityLook } from "./ActivityAnswer";
import { ChapterGate } from "./ChapterGate";
import { ChestArt } from "./ChestArt";
import { ChestOpening } from "./ChestOpening";
import { ChestStop } from "./ChestStop";
import { CompassGlyph, JourneyStar, SummitGlyph } from "./JourneyIcons";
import { JourneyNode } from "./JourneyNode";
import { JourneyScene } from "./JourneyScene";
import { StageUnlock } from "./StageUnlock";

const SHEET_RADIUS = 28;
/** How far down the view a chosen stop settles. */
const EYE = 0.6;
const LAST_CHAPTER = JOURNEY_SIZE / CHAPTER_SIZE;
const chapters = Array.from({ length: LAST_CHAPTER }, (_, i) => i + 1);
export function JourneyScreen() {
  const { data, start, openChest } = useGameLibrary(),
    { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter();
  const p = useMemo(() => journeyProgress(data.games), [data.games]);
  const home = chapterOf(p.unlocked);
  /** The chapter in the middle of the view; only its neighbours are drawn. */
  const [chapter, setChapter] = useState(home);
  /** The player's own stop has been scrolled out of the view. */
  const [away, setAway] = useState<"up" | "down" | null>(null);
  const [selected, setSelected] = useState(p.unlocked);
  // One lock opening per finished round, however often the map is revisited.
  const params = useLocalSearchParams<{ next?: string; from?: string }>();
  const reduced = useReducedMotion();
  const [played, setPlayed] = useState<string | null>(null);
  const unlocking =
    !!params.from &&
    params.from !== played &&
    params.from === data.games.at(-1)?.id &&
    Number(params.next) === p.unlocked &&
    justUnlocked(data.games, p.unlocked)
      ? p.unlocked
      : null;
  /** An earned chest is waiting outside the view. */
  const [chestAway, setChestAway] = useState(false);
  const [opening, setOpening] = useState<number | null>(null);
  const [closedChest, setClosedChest] = useState<number | null>(null);
  const waiting = waitingChest(data, p);
  const tapChest = async (chest: number) => {
    if (!chestEarned(chest, p)) setClosedChest(chest);
    else if (await openChest(chest)) setOpening(chest);
  };
  // The chest a round has just earned opens by itself, after the next stop.
  const earnedNow =
    !!params.from &&
    params.from === played &&
    params.from === data.games.at(-1)?.id &&
    waiting !== null &&
    p.unlocked === waiting * CHAPTER_SIZE + 1
      ? waiting
      : null;
  const openEarned = useEffectEvent((chest: number) => void tapChest(chest));
  useEffect(() => {
    if (earnedNow === null) return;
    const timer = setTimeout(() => openEarned(earnedNow), 1100);
    return () => clearTimeout(timer);
  }, [earnedNow]);
  const [pop] = useState(() => new Animated.Value(1));
  const opened = useCallback(() => {
    setPlayed(params.from ?? null);
    pop.setValue(0.5);
    Animated.spring(pop, {
      toValue: 1,
      speed: 9,
      bounciness: 17,
      useNativeDriver: false,
    }).start();
  }, [params.from, pop]);
  const map = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [view, setView] = useState({
    width: windowWidth,
    height: Math.max(360, windowHeight - 250),
  });
  // Every chapter fills the width; their pictures join into one long road.
  const scale = view.width / SCENE_WIDTH;
  const sceneHeight = SCENE_HEIGHT * scale;
  const sceneTop = (value: number) => (LAST_CHAPTER - value) * sceneHeight;
  const [placed, setPlaced] = useState(false);
  const showStage = useCallback(
    (stage: number, animated: boolean) => {
      const y =
        (LAST_CHAPTER - chapterOf(stage)) * sceneHeight +
        stageStop(stage).y * scale;
      map.current?.scrollTo({
        y: Math.max(0, y - view.height * EYE),
        animated,
      });
    },
    [scale, sceneHeight, view.height],
  );
  // Start at the player's stop on every visit and whenever the layout changes.
  useFocusEffect(
    useCallback(() => {
      const frame = requestAnimationFrame(() => {
        setSelected(p.unlocked);
        setChapter(chapterOf(p.unlocked));
        showStage(p.unlocked, false);
        setPlaced(true);
      });
      return () => cancelAnimationFrame(frame);
    }, [p.unlocked, showStage]),
  );
  const nodeSize = Math.max(46, Math.min(84, 130 * scale));
  const chestSize = Math.round(nodeSize * (view.width < 360 ? 1.08 : 1.25));
  const begin = (stage: number) => {
    if (
      stage <= p.unlocked &&
      unlocking === null &&
      start("mixed", undefined, undefined, undefined, undefined, {
        journeyStage: stage,
      })
    )
      router.push("/quiz");
  };
  const chapterName = (value: number) =>
    t(`journey.chapter.${value}` as "journey.chapter.1");
  const chapterStages = (value: number) =>
    `${(value - 1) * CHAPTER_SIZE + 1}–${value * CHAPTER_SIZE}`;
  const activity = stageActivity(selected);
  const selectedStars = p.best[selected] ?? 0;
  const pillInk = theme.dark ? "#DAD3FF" : "#4A3AA8";
  const clear = theme.dark ? "rgba(21,33,56,0)" : "rgba(248,249,254,0)";
  /** Away from the next stop, but never past the edge of the map. */
  const hintShift = (x: number, next = 0) =>
    next > x
      ? -Math.max(0, Math.min(36, x * scale - 72))
      : Math.max(0, Math.min(36, view.width - x * scale - 72));
  const stopsOf = (value: number) =>
    trailStops(value)
      .map((point, i, stops) => ({
        point,
        next: stops[i + 1],
        stage: (value - 1) * CHAPTER_SIZE + i + 1,
      }))
      // The current stop and its callout stay above neighbouring stops.
      .sort(
        (a, b) =>
          Number(a.stage === p.unlocked) - Number(b.stage === p.unlocked),
      );
  const drawn = chapters
    .filter((value) => value === home || Math.abs(value - chapter) <= 1)
    // The player's own chapter lies on top, with the callout of its stop.
    .sort((a, b) => Number(a === home) - Number(b === home));
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 18,
          paddingBottom: 6,
          gap: 10,
          zIndex: 1,
        }}
      >
        <Txt
          face="display"
          size={30}
          weight="bold"
          accessibilityRole="header"
          style={{ lineHeight: 38 }}
        >
          {t("journey.title")}
        </Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              flexShrink: 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingLeft: 10,
              paddingRight: 16,
              minHeight: 38,
              borderRadius: 19,
              backgroundColor: theme.dark ? "#37335F" : "#E7E1FF",
            }}
          >
            <CompassGlyph size={21} color={pillInk} />
            <Txt
              size={14}
              weight="bold"
              color={pillInk}
              style={{ flexShrink: 1 }}
            >
              {`${chapterName(chapter)} · ${chapterStages(chapter)}`}
            </Txt>
          </View>
          <View style={{ flexDirection: "row", marginLeft: "auto" }}>
            {(
              [
                ["chevron-left", "journey.previousChapter", chapter - 1],
                ["chevron-right", "journey.nextChapter", chapter + 1],
              ] as const
            ).map(([icon, label, target]) => {
              const off = target < 1 || target > LAST_CHAPTER;
              return (
                <Tap
                  key={icon}
                  label={t(label)}
                  disabled={off}
                  onPress={() =>
                    showStage((target - 1) * CHAPTER_SIZE + 1, true)
                  }
                  style={{
                    width: 44,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: off ? 0.3 : 1,
                  }}
                >
                  <Icon name={icon} size={24} color={pillInk} />
                </Tap>
              );
            })}
          </View>
        </View>
      </View>
      <View
        style={{ flex: 1, marginTop: -22, marginBottom: -SHEET_RADIUS }}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          // A map hidden behind another screen measures nothing; keep its size.
          if (width > 0 && height > 0) setView({ width, height });
        }}
      >
        <ScrollView
          ref={map}
          testID="journey-map"
          bounces={false}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={(event) => {
            const top = event.nativeEvent.contentOffset.y;
            const seen =
              LAST_CHAPTER -
              Math.floor((top + view.height * EYE) / sceneHeight);
            const own = sceneTop(home) + stageStop(p.unlocked).y * scale;
            if (waiting !== null) {
              const at = sceneTop(waiting) + chestPlace(waiting).y * scale;
              setChestAway(at < top + 40 || at > top + view.height - 60);
            }
            setAway(own < top ? "up" : own > top + view.height ? "down" : null);
            setChapter(Math.max(1, Math.min(LAST_CHAPTER, seen)));
          }}
          style={{ opacity: placed ? 1 : 0 }}
        >
          <View
            style={{
              width: view.width,
              height: sceneHeight * LAST_CHAPTER,
              direction: "ltr",
              overflow: "hidden",
              backgroundColor: theme.dark ? "#1D3A45" : "#8FBF7A",
            }}
          >
            {drawn.map((value) => (
              <View
                key={value}
                style={{ position: "absolute", left: 0, top: sceneTop(value) }}
              >
                <JourneyScene chapter={value} scale={scale} dark={theme.dark} />
              </View>
            ))}
            {chapters.slice(1).map((value) => (
              <ChapterGate
                key={value}
                chapter={value}
                top={sceneTop(value - 1)}
                width={view.width}
                title={chapterName(value)}
                stages={chapterStages(value)}
                locked={value > home}
              />
            ))}
            {/* Above every picture: a callout may reach into the next chapter. */}
            {drawn.map((value) => (
              <View
                key={value}
                style={{
                  position: "absolute",
                  left: 0,
                  top: sceneTop(value),
                }}
              >
                {stopsOf(value).map(({ point, next, stage }) => {
                  const stars = p.best[stage] ?? 0;
                  const state =
                    stage > p.unlocked || stage === unlocking
                      ? "locked"
                      : stars
                        ? "completed"
                        : "current";
                  const half =
                    Math.round(
                      state === "current" ? nodeSize * 1.28 : nodeSize,
                    ) / 2;
                  return (
                    <View
                      key={stage}
                      style={{
                        position: "absolute",
                        left: point.x * scale - half,
                        top: point.y * scale - half,
                      }}
                    >
                      <JourneyNode
                        stage={stage}
                        state={state}
                        stars={stars}
                        selected={stage === selected}
                        size={nodeSize}
                        hint={t("journey.current")}
                        hintShift={hintShift(
                          point.x,
                          (next ?? chestPlace(value)).x,
                        )}
                        label={t("journey.node", {
                          stage,
                          status: t(`journey.${state}`),
                          stars,
                        })}
                        activity={stageActivity(stage)}
                        pop={stage === p.unlocked ? pop : undefined}
                        onPress={() =>
                          // A second tap on the chosen stop steps right in.
                          stage === selected ? begin(stage) : setSelected(stage)
                        }
                      />
                    </View>
                  );
                })}
                <View
                  style={{
                    position: "absolute",
                    left: chestPlace(value).x * scale - chestSize / 2,
                    top: chestPlace(value).y * scale - chestSize / 2,
                  }}
                >
                  <ChestStop
                    chest={value}
                    size={chestSize}
                    reduced={reduced}
                    state={
                      chestOpened(data, value)
                        ? "open"
                        : chestEarned(value, p)
                          ? "ready"
                          : "locked"
                    }
                    note={
                      chestEarned(value, p)
                        ? t("chest.open")
                        : `${Math.max(0, p.unlocked - 1 - (value - 1) * CHAPTER_SIZE)} / ${CHAPTER_SIZE}`
                    }
                    label={`${t("chest.title", { stage: value * CHAPTER_SIZE })}, ${t(chestOpened(data, value) ? "chest.opened" : chestEarned(value, p) ? "chest.waiting" : "journey.locked")}`}
                    onPress={() => void tapChest(value)}
                  />
                </View>
                {value === home && (
                  <StageUnlock
                    key={params.from}
                    stage={unlocking}
                    scale={scale}
                    size={nodeSize}
                    reduced={reduced}
                    onOpen={opened}
                  />
                )}
              </View>
            ))}
          </View>
        </ScrollView>
        <LinearGradient
          pointerEvents="none"
          colors={[theme.background, clear]}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 46,
          }}
        />
        {waiting !== null && chestAway && !unlocking && (
          <Tap
            label={t("chest.waiting")}
            onPress={() => showStage(waiting * CHAPTER_SIZE, true)}
            style={{
              position: "absolute",
              left: 16,
              bottom: SHEET_RADIUS + 16,
              minHeight: 48,
              paddingLeft: 8,
              paddingRight: 16,
              borderRadius: 24,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: "#E8432E",
              boxShadow: "0px 5px 14px rgba(20,24,70,0.32)",
            }}
          >
            <ChestArt size={34} state="ready" />
            <Txt size={15} weight="heavy" color="#FFFFFF">
              {t("chest.open")}
            </Txt>
          </Tap>
        )}
        {away && (
          <Tap
            label={t("journey.current")}
            onPress={() => {
              setSelected(p.unlocked);
              showStage(p.unlocked, true);
            }}
            style={{
              position: "absolute",
              right: 16,
              bottom: SHEET_RADIUS + 16,
              minHeight: 48,
              paddingHorizontal: 18,
              borderRadius: 24,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              backgroundColor: "#FFD23F",
              boxShadow: "0px 5px 14px rgba(20,24,70,0.32)",
            }}
          >
            <Icon name={`arrow-${away}`} size={20} color="#4A2C00" />
            <Txt size={15} weight="heavy" color="#4A2C00">
              {t("journey.stage", { stage: p.unlocked })}
            </Txt>
          </Tap>
        )}
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderTopLeftRadius: SHEET_RADIUS,
          borderTopRightRadius: SHEET_RADIUS,
          backgroundColor: theme.card,
          boxShadow: "0px -6px 18px rgba(24,48,66,0.10)",
        }}
      >
        {view.width >= 360 && (
          <View
            style={{
              width: 54,
              height: 54,
              borderRadius: 17,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor:
                activity === "quiz"
                  ? theme.panel
                  : activityLook[activity].color,
            }}
          >
            {activity === "quiz" ? (
              <SummitGlyph size={42} />
            ) : (
              <Icon
                name={activityLook[activity].icon}
                size={27}
                color="#FFFFFF"
              />
            )}
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Txt
            size={22}
            face="display"
            weight="bold"
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{ lineHeight: 28 }}
          >
            {p.finished
              ? t("journey.finished")
              : t("journey.stage", { stage: selected })}
          </Txt>
          {activity !== "quiz" && !selectedStars ? (
            <ActivityPill
              small
              activity={activity}
              label={t(`activity.${activity}`)}
            />
          ) : (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{ flexDirection: "row", gap: 2, marginLeft: -2 }}
            >
              {[1, 2, 3].map((n) => (
                <JourneyStar
                  key={n}
                  size={19}
                  earned={n <= selectedStars}
                  outline="transparent"
                  empty={theme.dark ? "#4A5C78" : "#D9DEEA"}
                />
              ))}
            </View>
          )}
        </View>
        <Button
          title={t("journey.start")}
          trailing="arrow-right"
          disabled={
            !journeyStage(selected) ||
            selected > p.unlocked ||
            unlocking !== null
          }
          style={{
            minWidth: view.width < 360 ? 112 : 128,
            borderRadius: 27,
            minHeight: 54,
            justifyContent: "center",
          }}
          onPress={() => begin(selected)}
        />
      </View>
      <Dialog
        visible={closedChest !== null}
        title={t("chest.title", { stage: (closedChest ?? 1) * CHAPTER_SIZE })}
        onClose={() => setClosedChest(null)}
      >
        <View style={{ alignItems: "center", gap: 12 }}>
          <ChestArt size={120} state="locked" />
          <Txt size={17} weight="bold" style={{ textAlign: "center" }}>
            {t("chest.inside", { count: chestHints(closedChest ?? 1) })}
          </Txt>
          <Txt color={theme.muted} style={{ textAlign: "center" }}>
            {t("chest.left", {
              left: (closedChest ?? 1) * CHAPTER_SIZE - p.unlocked + 1,
            })}
          </Txt>
        </View>
      </Dialog>
      {opening !== null && (
        <ChestOpening
          key={opening}
          chest={opening}
          reduced={reduced}
          onClose={() => setOpening(null)}
        />
      )}
    </View>
  );
}
