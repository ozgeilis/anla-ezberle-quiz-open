import React, {
  useMemo,
  useRef,
  useState,
  useCallback,
  type ComponentRef,
} from "react";
import { Image, ScrollView, View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useRouter, useFocusEffect } from "expo-router";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { SettingsButton } from "../../components/ui/SettingsButton";
import { useGameLibrary } from "../../storage/GameProvider";
import { journeyProgress } from "../../domain/journey/progress";
import { CHAPTER_SIZE, journeyStage } from "../../domain/journey/catalog";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
import { journeyArt } from "./JourneyArt";

const xs = [95, 195, 250, 170, 75, 130, 235, 220, 105, 155];
const yAt = (i: number) => 1080 - i * 108;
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
  const { width, fontScale } = useWindowDimensions();
  const mapWidth = Math.min(width, 680);
  const scale = mapWidth / 320;
  const base = (chapter - 1) * CHAPTER_SIZE;
  const positions = xs.map((x, i) => ({ x, y: yAt(i) }));
  const path = positions
    .map((point, i) =>
      i === 0
        ? `M${point.x},${point.y}`
        : `C${positions[i - 1]!.x},${point.y + 65} ${point.x},${point.y + 65} ${point.x},${point.y}`,
    )
    .join(" ");
  const changeChapter = (value: number) => {
    setChapter(value);
    setSelected(Math.min(p.unlocked, (value - 1) * CHAPTER_SIZE + 1));
  };
  const selectedStage = journeyStage(selected);
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ paddingHorizontal: 22, paddingTop: 14, gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Txt
            face="display"
            size={26}
            weight="bold"
            accessibilityRole="header"
            style={{ flex: 1 }}
          >
            {t("journey.title")}
          </Txt>
          <SettingsButton />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <Tap
            label={t("journey.previousChapter")}
            disabled={chapter === 1}
            onPress={() => changeChapter(chapter - 1)}
            style={{ padding: 12, opacity: chapter === 1 ? 0.3 : 1 }}
          >
            <Icon name="chevron-left" />
          </Tap>
          <View style={{ flex: 1, alignItems: "center", gap: 2 }}>
            <Txt size={12} color={theme.accent} weight="semibold">
              {t("journey.chapter", { chapter })}
            </Txt>
            <Txt size={16} weight="semibold" style={{ textAlign: "center" }}>
              {t(`journey.chapter.${chapter}` as "journey.chapter.1")}
            </Txt>
          </View>
          <Tap
            label={t("journey.nextChapter")}
            disabled={chapter === 10 || chapter * CHAPTER_SIZE >= p.unlocked}
            onPress={() => changeChapter(chapter + 1)}
            style={{
              padding: 12,
              opacity: chapter * CHAPTER_SIZE >= p.unlocked ? 0.3 : 1,
            }}
          >
            <Icon name="chevron-right" />
          </Tap>
        </View>
      </View>
      <ScrollView
        key={chapter}
        ref={map}
        style={{ flex: 1 }}
        contentContainerStyle={{ alignItems: "center" }}
        onContentSizeChange={() =>
          map.current?.scrollTo({
            y: Math.max(
              0,
              (yAt(Math.min(9, Math.max(0, p.unlocked - base - 1))) - 240) *
                scale,
            ),
            animated: false,
          })
        }
      >
        <View style={{ width: mapWidth, height: 1180 * scale }}>
          <Image
            source={journeyArt.landscape}
            accessible={false}
            resizeMode="cover"
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              opacity: theme.dark ? 0.35 : 1,
            }}
          />
          <Svg
            width={mapWidth}
            height={1180 * scale}
            viewBox="0 0 320 1180"
            style={{ position: "absolute" }}
            aria-hidden
          >
            <Path
              d={path}
              stroke={theme.dark ? "#304C58" : "#FFFFFF"}
              strokeWidth={16}
              fill="none"
            />
            <Path
              d={path}
              stroke={theme.dark ? "#77C9C8" : "#66AAA4"}
              strokeWidth={5}
              fill="none"
            />
          </Svg>
          {positions.map((point, i) => {
            const stage = base + i + 1,
              stars = p.best[stage] ?? 0,
              locked = stage > p.unlocked,
              current = stage === selected;
            const status = t(
              locked
                ? "journey.locked"
                : stars
                  ? "journey.completed"
                  : "journey.current",
            );
            return (
              <View
                key={stage}
                style={{
                  position: "absolute",
                  left: point.x * scale - 43,
                  top: point.y * scale - 43,
                  width: 86,
                  alignItems: "center",
                  gap: 3,
                }}
              >
                <Tap
                  label={t("journey.node", { stage, status, stars })}
                  disabled={locked}
                  selected={current}
                  onPress={() => setSelected(stage)}
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 40,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: locked
                      ? theme.panel
                      : current
                        ? theme.primary
                        : theme.card,
                    borderWidth: current ? 5 : 3,
                    borderColor: current ? "#F5CB55" : theme.card,
                    boxShadow: "0px 4px 6px rgba(22,51,70,0.18)",
                  }}
                >
                  <Txt
                    size={27}
                    weight="bold"
                    tabular
                    color={
                      locked
                        ? theme.muted
                        : current
                          ? theme.onPrimary
                          : theme.accent
                    }
                  >
                    {stage}
                  </Txt>
                  {locked && <Icon name="lock" size={12} color={theme.muted} />}
                </Tap>
                {!!stars && (
                  <View
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={{
                      flexDirection: "row",
                      backgroundColor: theme.card,
                      borderRadius: 12,
                      paddingHorizontal: 5,
                      paddingVertical: 2,
                    }}
                  >
                    {[1, 2, 3].map((n) => (
                      <Icon
                        key={n}
                        name="star"
                        size={16}
                        color={n <= stars ? theme.goldInk : theme.border}
                      />
                    ))}
                  </View>
                )}
                {current && (
                  <Txt
                    size={11}
                    color={theme.text}
                    weight="bold"
                    style={{
                      backgroundColor: theme.card,
                      paddingHorizontal: 6,
                      borderRadius: 6,
                      textAlign: "center",
                    }}
                  >
                    {t("journey.current")}
                  </Txt>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
      <View
        style={{
          padding: 18,
          gap: 8,
          borderTopWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.card,
        }}
      >
        {p.finished && (
          <Txt size={16} weight="bold">
            {t("journey.finished")}
          </Txt>
        )}
        <View
          style={{
            flexDirection: fontScale > 1.35 ? "column" : "row",
            alignItems: fontScale > 1.35 ? "stretch" : "center",
            gap: 14,
          }}
        >
          <View style={{ flex: 1, gap: 3 }}>
            <Txt size={21} face="display" weight="bold">
              {t("journey.stage", { stage: selected })}
            </Txt>
            <Txt size={12} color={theme.muted}>
              {t("journey.rules")}
            </Txt>
          </View>
          <Button
            title={t("journey.start")}
            trailing="arrow-right"
            disabled={!selectedStage || selected > p.unlocked}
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
        <Txt size={11} color={theme.muted}>
          {t("journey.starsRule")}
        </Txt>
      </View>
    </View>
  );
}
