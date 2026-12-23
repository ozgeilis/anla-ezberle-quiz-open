import { LinearGradient } from "expo-linear-gradient";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { CHAPTER_SIZE, journeyStage } from "../../domain/journey/catalog";
import { journeyProgress } from "../../domain/journey/progress";
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  trailStops,
} from "../../domain/journey/trail";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { stageActivity } from "../../domain/journey/activities";
import { activityLook } from "./ActivityAnswer";
import { CompassGlyph, JourneyStar, SummitGlyph } from "./JourneyIcons";
import { JourneyNode } from "./JourneyNode";
import { JourneyScene } from "./JourneyScene";

const SHEET_RADIUS = 28;
export function JourneyScreen() {
  const { data, start } = useGameLibrary(),
    { t } = useLanguage(),
    theme = useTheme(),
    router = useRouter();
  const p = useMemo(() => journeyProgress(data.games), [data.games]);
  const [chapter, setChapter] = useState(() =>
    Math.ceil(p.unlocked / CHAPTER_SIZE),
  );
  const [selected, setSelected] = useState(p.unlocked);
  useFocusEffect(
    useCallback(() => {
      setChapter(Math.ceil(p.unlocked / CHAPTER_SIZE));
      setSelected(p.unlocked);
    }, [p.unlocked]),
  );
  const map = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [view, setView] = useState({
    width: windowWidth,
    height: Math.max(360, windowHeight - 250),
  });
  // Cover the viewport; short or wide screens scroll the same scene vertically.
  const scale = Math.max(view.width / SCENE_WIDTH, view.height / SCENE_HEIGHT);
  const sceneHeight = SCENE_HEIGHT * scale;
  const left = (view.width - SCENE_WIDTH * scale) / 2;
  useEffect(() => {
    const target = trailStops[(selected - 1) % CHAPTER_SIZE]!;
    const frame = requestAnimationFrame(() =>
      map.current?.scrollTo({
        y: Math.max(0, target.y * scale - view.height * 0.55),
        animated: false,
      }),
    );
    return () => cancelAnimationFrame(frame);
    // Re-centre when the layout or chapter changes, never on each selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, view.height, chapter, p.unlocked]);
  const nodeSize = Math.max(46, Math.min(84, 122 * scale));
  const base = (chapter - 1) * CHAPTER_SIZE;
  const changeChapter = (value: number) => {
    setChapter(value);
    setSelected(Math.min(p.unlocked, (value - 1) * CHAPTER_SIZE + 1));
  };
  const lastOpen = Math.ceil(p.unlocked / CHAPTER_SIZE);
  const activity = stageActivity(selected);
  const selectedStars = p.best[selected] ?? 0;
  const pillInk = theme.dark ? "#DAD3FF" : "#4A3AA8";
  const clear = theme.dark ? "rgba(21,33,56,0)" : "rgba(248,249,254,0)";
  const stops = trailStops
    .map((point, i) => ({ point, stage: base + i + 1 }))
    // The current stop and its callout stay above neighbouring stops.
    .sort(
      (a, b) => Number(a.stage === p.unlocked) - Number(b.stage === p.unlocked),
    );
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
              {`${t(`journey.chapter.${chapter}` as "journey.chapter.1")} · ${base + 1}–${base + CHAPTER_SIZE}`}
            </Txt>
          </View>
          {lastOpen > 1 && (
            <View style={{ flexDirection: "row", marginLeft: "auto" }}>
              {(
                [
                  ["chevron-left", "journey.previousChapter", chapter - 1],
                  ["chevron-right", "journey.nextChapter", chapter + 1],
                ] as const
              ).map(([icon, label, target]) => {
                const off = target < 1 || target > lastOpen;
                return (
                  <Tap
                    key={icon}
                    label={t(label)}
                    disabled={off}
                    onPress={() => changeChapter(target)}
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
          )}
        </View>
      </View>
      <View
        style={{ flex: 1, marginTop: -22, marginBottom: -SHEET_RADIUS }}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setView({ width, height });
        }}
      >
        <ScrollView
          key={chapter}
          ref={map}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              width: view.width,
              height: sceneHeight,
              overflow: "hidden",
            }}
          >
            <View style={{ position: "absolute", left, top: 0 }}>
              <JourneyScene scale={scale} dark={theme.dark} />
              {stops.map(({ point, stage }) => {
                const next = trailStops[stage - base];
                const stars = p.best[stage] ?? 0;
                const state =
                  stage > p.unlocked
                    ? "locked"
                    : stars
                      ? "completed"
                      : "current";
                const half =
                  Math.round(state === "current" ? nodeSize * 1.28 : nodeSize) /
                  2;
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
                      hintShift={next && next.x > point.x ? -18 : 18}
                      label={t("journey.node", {
                        stage,
                        status: t(`journey.${state}`),
                        stars,
                      })}
                      activity={stageActivity(stage)}
                      onPress={() => setSelected(stage)}
                    />
                  </View>
                );
              })}
            </View>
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
            height: 64,
          }}
        />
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
            <Txt
              size={14}
              weight="bold"
              numberOfLines={1}
              adjustsFontSizeToFit
              color={theme.dark ? theme.muted : activityLook[activity].color}
            >
              {t(`activity.${activity}`)}
            </Txt>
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
          disabled={!journeyStage(selected) || selected > p.unlocked}
          style={{
            minWidth: view.width < 360 ? 112 : 128,
            borderRadius: 27,
            minHeight: 54,
            justifyContent: "center",
          }}
          onPress={() => {
            if (
              start("mixed", undefined, undefined, undefined, undefined, {
                journeyStage: selected,
              })
            )
              router.push("/quiz");
          }}
        />
      </View>
    </View>
  );
}
