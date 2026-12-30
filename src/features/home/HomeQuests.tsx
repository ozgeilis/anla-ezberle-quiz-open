import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { View } from "react-native";
import { Icon, Tap, Txt, type IconName } from "../../components/ui";
import {
  dailyQuests,
  QUEST_BONUS_XP,
  questDay,
  questsDone,
  type Quest,
} from "../../domain/scoring/quests";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import type { HomeSize } from "./size";
import { ExtraQuest } from "./ExtraQuest";
import { activityLook } from "../journey/ActivityAnswer";

const looks = {
  stage: { icon: "flag", color: "#00827D", tone: "teal" },
  correct: { icon: "zap", color: "#C77700", tone: "gold" },
} as const;
/** No two rows share a colour: puzzles borrow violet beside the teal stage row. */
const gameLooks = {
  word: { tone: "violet" },
  blank: { tone: "coral" },
  truefalse: { tone: "blue" },
  puzzle: { tone: "violet", color: activityLook.word.color },
} as const;
export function HomeQuests({ today, room }: { today: string; room: HomeSize }) {
  const { t } = useLanguage(),
    { data, start } = useGameLibrary(),
    router = useRouter(),
    theme = useTheme();
  // Noon keeps the calendar day whatever the phone's own time zone is.
  const tight = room !== "large";
  const day = questDay(Date.parse(`${today}T09:00:00Z`));
  const quests = useMemo(() => dailyQuests(data.games, day), [data.games, day]);
  const complete = questsDone(quests);
  const open = (quest: Quest) => {
    if (quest.id === "stage") return router.push("/journey");
    if (
      start(
        "mixed",
        undefined,
        undefined,
        undefined,
        undefined,
        quest.activity ? { activity: quest.activity } : { quickPlay: true },
      )
    )
      router.push("/quiz");
  };
  return (
    <View style={{ gap: tight ? 5 : 7 }} testID="home-quests">
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Txt
          size={tight ? 14 : 16}
          face="display"
          weight="bold"
          maxFontSizeMultiplier={1.2}
          accessibilityRole="header"
          style={{ flexShrink: 1 }}
        >
          {t("quests.title")}
        </Txt>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            borderRadius: 999,
            paddingHorizontal: 8,
            paddingVertical: 2,
            backgroundColor: complete ? "#0A8F5B" : "#FFD23F",
          }}
        >
          <Icon
            name={complete ? "check" : "gift"}
            size={12}
            color={complete ? "#FFFFFF" : "#4A2C00"}
          />
          <Txt
            size={12}
            weight="heavy"
            maxFontSizeMultiplier={1.2}
            color={complete ? "#FFFFFF" : "#4A2C00"}
            tabular
          >
            {t("quests.bonus", { xp: QUEST_BONUS_XP })}
          </Txt>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {quests.map((quest) => {
          const look = quest.activity
            ? { ...activityLook[quest.activity], ...gameLooks[quest.activity] }
            : looks[quest.id as "stage" | "correct"];
          const tile = homeTile(look.tone, theme.dark);
          const done = quest.value >= quest.target;
          const color = done ? "#0A8F5B" : look.color;
          const full = quest.activity
            ? t("quests.game", {
                game: t(`activity.${quest.activity}`),
                count: quest.target,
              })
            : t(`quests.${quest.id as "stage" | "correct"}`, {
                count: quest.target,
              });
          return (
            <View key={quest.id} style={{ flex: 1, minWidth: 0 }}>
              <Tap
                fill
                label={`${full}. ${quest.value} / ${quest.target}`}
                onPress={() => open(quest)}
                style={{
                  flex: 1,
                  gap: tight ? 4 : 6,
                  padding: tight ? 6 : 8,
                  borderRadius: 16,
                  borderWidth: 1.5,
                  borderColor: tile.edge,
                  backgroundColor: tile.fill,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View
                    style={{
                      width: tight ? 24 : 28,
                      height: tight ? 24 : 28,
                      borderRadius: 9,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: color,
                    }}
                  >
                    <Icon
                      name={(done ? "check" : look.icon) as IconName}
                      size={tight ? 13 : 15}
                      color="#FFFFFF"
                    />
                  </View>
                  <Txt
                    size={13}
                    weight="heavy"
                    color={tile.ink}
                    maxFontSizeMultiplier={1.15}
                    tabular
                  >
                    {`${quest.value}/${quest.target}`}
                  </Txt>
                </View>
                {/* The target already stands above, so a game needs only its name. */}
                <Txt
                  size={11}
                  weight="bold"
                  color={tile.ink}
                  maxFontSizeMultiplier={1.15}
                  numberOfLines={2}
                  style={{ flex: 1, lineHeight: 13, minHeight: 26 }}
                >
                  {quest.activity ? t(`activity.${quest.activity}`) : full}
                </Txt>
                <View
                  style={{
                    height: 5,
                    borderRadius: 5,
                    overflow: "hidden",
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,0.18)"
                      : "rgba(255,255,255,0.9)",
                  }}
                >
                  <View
                    style={{
                      height: 5,
                      borderRadius: 5,
                      width: `${(quest.value / quest.target) * 100}%`,
                      backgroundColor: color,
                    }}
                  />
                </View>
              </Tap>
            </View>
          );
        })}
      </View>
      <ExtraQuest day={day} />
    </View>
  );
}
