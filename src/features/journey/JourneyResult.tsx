import React from "react";
import { View } from "react-native";
import { Txt } from "../../components/ui";
import Svg, { Path } from "react-native-svg";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
import { journeyStars } from "../../domain/journey/progress";
export function JourneyResult({
  stage,
  correct,
}: {
  stage: number;
  correct: number;
}) {
  const { t } = useLanguage(),
    theme = useTheme(),
    stars = journeyStars(correct);
  return (
    <View
      testID="journey-result"
      style={{ alignItems: "center", gap: 12, paddingVertical: 14 }}
    >
      <View
        accessible
        accessibilityLabel={t("journey.node", {
          stage,
          status: t(stars ? "journey.completed" : "journey.current"),
          stars,
        })}
        style={{ flexDirection: "row", gap: 16, alignItems: "center" }}
      >
        {[1, 2, 3].map((n) => (
          <Svg
            key={n}
            width={n === 2 ? 62 : 50}
            height={n === 2 ? 62 : 50}
            viewBox="0 0 64 64"
            aria-hidden
          >
            <Path
              d="M32 4 L40 22 L60 25 L45 39 L49 59 L32 49 L15 59 L19 39 L4 25 L24 22 Z"
              fill={n <= stars ? "#F5CB55" : theme.panel}
              stroke={n <= stars ? theme.goldInk : theme.border}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          </Svg>
        ))}
      </View>
      <Txt size={38} weight="bold" color={theme.accent} tabular>
        {correct} / 10
      </Txt>
    </View>
  );
}
