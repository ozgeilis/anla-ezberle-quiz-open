import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import { type Difficulty } from "../../content/questions";
import { brandColors, difficultyPalette, useTheme } from "../../theme/tokens";
const stars = { easy: 1, medium: 2, hard: 3 } as const;
export function CategoryDifficulty({
  level,
  selected,
  onPress,
}: {
  level: Difficulty;
  selected: boolean;
  onPress: () => void;
}) {
  const { t } = useLanguage();
  const name = t(`difficulty.${level}`);
  const theme = useTheme();
  const paint = difficultyPalette(level, theme.dark);
  const ink = paint.ink;
  return (
    <Tap
      role="radio"
      label={t("difficulty.label", { name })}
      selected={selected}
      onPress={onPress}
      style={{
        borderRadius: 16,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? brandColors.gold : paint.edge,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          backgroundColor: paint.gradient[0],
          minHeight: 77,
          padding: 8,
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
        }}
      >
        <View style={{ flexDirection: "row", gap: 3 }}>
          {Array.from({ length: stars[level] }, (_, i) => (
            <Icon key={i} name="star" size={15} color={paint.icon} />
          ))}
        </View>
        <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
          {selected && <Icon name="check-circle" size={14} color={ink} />}
          <Txt size={14} weight="semibold" color={ink}>
            {name}
          </Txt>
        </View>
      </View>
    </Tap>
  );
}
