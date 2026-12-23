import { childPalette } from "../../theme/palette";
import React from "react";
import { View } from "react-native";
import { Button, Tap, Txt } from "../../components/ui";
import { serverLanguage } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import type { ChildQuestion } from "../../content/children/model";
import type { ChildRound } from "./round";
import { childCopy } from "./copy";
const { ink, muted, edge } = childPalette;
export function ChildRoundView({
  round,
  question,
  chosen,
  setChosen,
  next,
}: {
  round: ChildRound;
  question: ChildQuestion;
  chosen: number | null;
  setChosen: (index: number) => void;
  next: () => Promise<void>;
}) {
  const { language } = useLanguage();
  const copy = childCopy[serverLanguage(language)];
  const text = question.text[round.language];
  return (
    <>
      {
        <>
          <Txt color={muted} weight="bold">
            {copy.question} {round.answers.length + 1} / 10
          </Txt>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {round.ids.map((id, i) => (
              <View
                key={id}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    i <= round.answers.length
                      ? childPalette.success
                      : "#DFE5CC",
                }}
              />
            ))}
          </View>
          <View
            style={{
              padding: 24,
              minHeight: 130,
              justifyContent: "center",
              borderRadius: 24,
              backgroundColor: childPalette.card,
              borderWidth: 1,
              borderColor: edge,
            }}
          >
            <Txt
              color={ink}
              size={23}
              weight="semibold"
              accessibilityRole="header"
            >
              {text.question}
            </Txt>
          </View>
          {text.options.map((option, i) => (
            <Tap
              key={i}
              label={`${"ABCD"[i]}. ${option}`}
              disabled={chosen !== null}
              selected={chosen === i}
              onPress={() => setChosen(i)}
              style={{
                padding: 18,
                minHeight: 60,
                borderRadius: 18,
                borderWidth: 2,
                borderColor:
                  chosen !== null && i === question.correct
                    ? childPalette.success
                    : chosen === i
                      ? childPalette.wrong
                      : edge,
                backgroundColor:
                  chosen !== null && i === question.correct
                    ? "#E3EDCC"
                    : childPalette.card,
              }}
            >
              <Txt color={ink} size={17} weight="medium">
                {option}
              </Txt>
            </Tap>
          ))}
          {chosen !== null && (
            <View
              accessibilityLiveRegion="polite"
              style={{
                padding: 18,
                gap: 10,
                borderRadius: 18,
                backgroundColor: childPalette.feedback,
              }}
            >
              <Txt weight="bold" color={ink}>
                {copy.correct}: {text.options[question.correct]}
              </Txt>
              <Txt color={ink}>{text.explanation}</Txt>
              <Button
                title={round.answers.length === 9 ? copy.finish : copy.next}
                onPress={next}
                variant="mustard"
              />
            </View>
          )}
        </>
      }
    </>
  );
}
