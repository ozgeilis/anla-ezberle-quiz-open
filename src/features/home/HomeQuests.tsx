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
export function HomeQuests({ today }: { today: string }) {
  const { t } = useLanguage(),
    { data, start } = useGameLibrary(),
    router = useRouter(),
    theme = useTheme();
  // Noon keeps the calendar day whatever the phone's own time zone is.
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
    <View style={{ gap: 12 }} testID="home-quests">
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Txt
          size={21}
          face="display"
          weight="bold"
          accessibilityRole="header"
          style={{ flexShrink: 1 }}
        >
          {t("quests.title")}
        </Txt>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            borderRadius: 999,
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: complete ? "#0A8F5B" : "#FFD23F",
          }}
        >
          <Icon
            name={complete ? "check" : "gift"}
            size={16}
            color={complete ? "#FFFFFF" : "#4A2C00"}
          />
          <Txt
            size={14}
            weight="heavy"
            color={complete ? "#FFFFFF" : "#4A2C00"}
            tabular
          >
            {t("quests.bonus", { xp: QUEST_BONUS_XP })}
          </Txt>
        </View>
      </View>
      {quests.map((quest) => {
        const look = quest.activity
          ? {
              ...activityLook[quest.activity],
              ...gameLooks[quest.activity],
            }
          : looks[quest.id as "stage" | "correct"];
        const tile = homeTile(look.tone, theme.dark);
        const done = quest.value >= quest.target;
        const title = quest.activity
          ? t("quests.game", {
              game: t(`activity.${quest.activity}`),
              count: quest.target,
            })
          : t(`quests.${quest.id as "stage" | "correct"}`, {
              count: quest.target,
            });
        return (
          <Tap
            key={quest.id}
            label={`${title}. ${quest.value} / ${quest.target}`}
            onPress={() => open(quest)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              padding: 12,
              borderRadius: 22,
              borderWidth: 1.5,
              borderColor: tile.edge,
              backgroundColor: tile.fill,
            }}
          >
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 17,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: done ? "#0A8F5B" : look.color,
              }}
            >
              <Icon
                name={(done ? "check" : look.icon) as IconName}
                size={25}
                color="#FFFFFF"
              />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 8 }}>
              <Txt size={16} weight="bold" color={tile.ink}>
                {title}
              </Txt>
              <View
                style={{
                  height: 9,
                  borderRadius: 9,
                  overflow: "hidden",
                  backgroundColor: theme.dark
                    ? "rgba(255,255,255,0.18)"
                    : "rgba(255,255,255,0.9)",
                }}
              >
                <View
                  style={{
                    height: 9,
                    borderRadius: 9,
                    width: `${(quest.value / quest.target) * 100}%`,
                    backgroundColor: done ? "#0A8F5B" : look.color,
                  }}
                />
              </View>
            </View>
            <Txt size={15} weight="heavy" color={tile.ink} tabular>
              {`${quest.value}/${quest.target}`}
            </Txt>
          </Tap>
        );
      })}
      <ExtraQuest day={day} />
    </View>
  );
}
