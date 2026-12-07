import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { type PlayCategoryId } from "../../domain/game/play-categories";
import { View, useWindowDimensions } from "react-native";
import { type CategoryArtworkId } from "./CategoryArtwork";
import { CategoryArtwork } from "./CategoryArtwork";
import { Icon, Tap, Txt, s } from "../../components/ui";
import { Difficulty } from "../../content/questions";
import { radius, shadows, useTheme } from "../../theme/tokens";
import { visibleCategoryOptions } from "./learning-options";

function PaintedCategory({
  title,
  subtitle,
  illustration,
  footer,
  selected = false,
  onPress,
}: {
  title: string;
  subtitle: string;
  illustration: CategoryArtworkId;
  footer?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const { t } = useLanguage();
  const theme = useTheme();
  const { width, fontScale } = useWindowDimensions();
  return (
    <Tap
      fill
      role="radio"
      label={`${title}. ${subtitle}${footer ? `. ${footer}` : ""}${selected ? `. ${t("common.selected")}` : ""}`}
      selected={selected}
      onPress={onPress}
      style={{
        borderRadius: 22,
        overflow: "hidden",
        borderColor: selected ? theme.accent : theme.border,
        borderWidth: selected ? 2 : 1,
        boxShadow: shadows.card,
      }}
    >
      <View
        style={{
          flex: 1,
          padding: 14,
          gap: 10,
          backgroundColor: selected ? theme.mintSurface : theme.card,
        }}
      >
        <CategoryArtwork id={illustration} />
        <Txt
          testID={`category-title-${illustration}`}
          size={width < 360 ? 14 : 16}
          weight="semibold"
          color={theme.text}
          style={{
            minHeight: fontScale > 1.3 ? undefined : width < 360 ? 60 : 44,
          }}
        >
          {title}
        </Txt>
        <Txt size={12} color={theme.muted}>
          {subtitle}
        </Txt>
        {footer && (
          <Txt size={11} color={theme.accent}>
            {footer}
          </Txt>
        )}
        <View style={{ position: "absolute", top: 14, right: 14 }}>
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: selected ? theme.primary : theme.card,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: selected ? theme.primary : theme.border,
            }}
          >
            <Icon
              name={selected ? "check" : "chevron-right"}
              color={selected ? theme.onPrimary : theme.accent}
              size={16}
            />
          </View>
        </View>
      </View>
    </Tap>
  );
}

export function LearningChoices({
  topics,
  selected,
  selectedMixed,
  onSelect,
  onSelectMixed,
}: {
  topics: ReturnType<typeof visibleCategoryOptions>;
  selected?: PlayCategoryId;
  selectedMixed: boolean;
  difficulty?: Difficulty;
  onSelect: (topic: PlayCategoryId) => void;
  onSelectMixed: () => void;
}) {
  const { t } = useLanguage();
  const theme = useTheme();
  const columns = useWindowDimensions().fontScale > 1.6 ? "100%" : "46%";
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t("category.select")}
      style={{ gap: 12 }}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {topics.map((topic) => (
          <View
            key={topic.id}
            style={{ flexBasis: columns, flexGrow: 1, minWidth: 0 }}
          >
            <PaintedCategory
              title={t(`category.${topic.id}.title`)}
              subtitle={t(`category.${topic.id}.subtitle`)}
              illustration={topic.artwork}
              selected={selected === topic.id}
              onPress={() => onSelect(topic.id)}
              footer={topic.exhausted ? t("category.exhausted") : undefined}
            />
          </View>
        ))}
      </View>
      <Tap
        role="radio"
        label={t("category.mixed.label")}
        selected={selectedMixed}
        onPress={onSelectMixed}
        style={{
          minHeight: 56,
          padding: 12,
          borderRadius: radius.md,
          backgroundColor: selectedMixed ? theme.mintSurface : theme.card,
          boxShadow: selectedMixed ? shadows.categorySelected : shadows.card,
          borderWidth: 1,
          borderColor: selectedMixed ? theme.accent : theme.border,
        }}
      >
        <View style={[s.row, { gap: 12 }]}>
          <Icon
            name="shuffle"
            size={20}
            color={selectedMixed ? theme.accent : theme.accent}
          />
          <View style={{ flex: 1 }}>
            <Txt
              size={16}
              weight="heavy"
              color={selectedMixed ? theme.accent : theme.text}
            >
              {t("category.mixed")}
            </Txt>
            <Txt size={12} color={theme.muted}>
              {t("category.mixed.detail")}
            </Txt>
          </View>
          <Icon
            name={selectedMixed ? "check-circle" : "chevron-right"}
            color={selectedMixed ? theme.accent : theme.muted}
            size={22}
          />
        </View>
      </Tap>
    </View>
  );
}
