import { childPalette } from "../../theme/palette";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { GameIllustration } from "../../components/game/GameIllustration";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { serverLanguage } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { childTopics, type ChildTopic } from "../../content/children/model";
import { playableChildQuestions } from "../../content/children/catalog";
import { childCopy } from "./copy";
const { ink, muted, edge } = childPalette;
const icons = [
  "sun",
  "moon",
  "droplet",
  "sunrise",
  "heart",
  "compass",
  "map",
  "smile",
  "book-open",
  "feather",
] as const;
export function ChildrenCatalogue({
  topic,
  setTopic,
  completedRounds,
  eligibleCount,
  canStart,
  start,
}: {
  topic: ChildTopic | null;
  setTopic: (topic: ChildTopic | null) => void;
  completedRounds: number;
  eligibleCount: number;
  canStart: boolean;
  start: () => void;
}) {
  const { language, selectLanguage } = useLanguage();
  const copy = childCopy[serverLanguage(language)];
  const { fontScale } = useWindowDimensions();
  return (
    <>
      {
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Dil / Language"
          style={{ flexDirection: "row", gap: 10 }}
        >
          {(["tr", "en"] as const).map((lang) => (
            <View key={lang} style={{ flex: 1 }}>
              <Tap
                fill
                role="radio"
                label={lang === "tr" ? "Türkçe" : "English"}
                selected={language === lang}
                onPress={() => void selectLanguage(lang)}
                style={{
                  minHeight: 44,
                  borderRadius: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor:
                    language === lang ? childPalette.panel : childPalette.card,
                  borderWidth: 1,
                  borderColor: edge,
                }}
              >
                <Txt color={ink} size={14} weight="semibold">
                  {lang === "tr" ? "Türkçe" : "English"}
                </Txt>
              </Tap>
            </View>
          ))}
        </View>
      }
      {
        <>
          <View
            style={{
              padding: 24,
              gap: 12,
              borderRadius: 28,
              borderWidth: 1,
              borderColor: edge,
            }}
          >
            <GameIllustration
              name="children"
              size={180}
              style={{ alignSelf: "center", width: "100%", height: 140 }}
            />
            <Txt size={30} weight="bold" color={ink}>
              {copy.intro}
            </Txt>
            <Txt color={muted}>{copy.detail}</Txt>
            <Txt size={13} weight="semibold" color={ink}>
              {playableChildQuestions.length} {copy.total} · {completedRounds}{" "}
              {copy.rounds}
            </Txt>
          </View>
          <Tap
            role="radio"
            selected={topic === null}
            label={copy.all}
            onPress={() => setTopic(null)}
            style={{
              padding: 16,
              backgroundColor: topic === null ? childPalette.panel : "#FFFFFF",
              borderRadius: 18,
              borderWidth: 1,
              borderColor: edge,
            }}
          >
            <Txt color={ink} weight="bold">
              {copy.all}
            </Txt>
          </Tap>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {childTopics.map((id, i) => (
              <View
                key={id}
                style={{
                  flexBasis: fontScale > 1.35 ? "100%" : "46%",
                  flexGrow: 1,
                  minWidth: 0,
                }}
              >
                <Tap
                  fill
                  role="radio"
                  selected={topic === id}
                  label={copy.topics[id]}
                  onPress={() => setTopic(id)}
                  style={{
                    minHeight: 96,
                    padding: 16,
                    gap: 10,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: topic === id ? childPalette.accent : edge,
                    backgroundColor:
                      topic === id ? childPalette.panel : childPalette.card,
                  }}
                >
                  <Icon name={icons[i]!} color={childPalette.accent} />
                  <Txt color={ink} weight="semibold" size={14}>
                    {copy.topics[id]}
                  </Txt>
                </Tap>
              </View>
            ))}
          </View>
          {eligibleCount < 10 && <Txt color={muted}>{copy.noBank}</Txt>}
          <Button
            title={copy.start}
            onPress={start}
            disabled={!canStart}
            variant="mustard"
          />
          <Txt color={muted} size={12}>
            {copy.privacy}
          </Txt>
        </>
      }
    </>
  );
}
