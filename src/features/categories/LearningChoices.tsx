import { useLanguage } from "../../localization/LanguageProvider";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { type PlayCategoryId } from "../../domain/game/play-categories";
import { View, useWindowDimensions } from "react-native";
import { type CategoryArtworkId } from "./CategoryArtwork";
import { type IconName } from "../../components/ui/primitives";
import { BrandMotif } from "../../components/ui/BrandMotif";
import { Icon, Tap, Txt, s } from "../../components/ui";
import { Difficulty } from "../../content/questions";
import { colors as c, radius, shadows, useTheme } from "../../theme/tokens";
import { topicVisuals } from "./category-visuals";
import { visibleCategoryOptions } from "./learning-options";

const categoryIcons: Partial<Record<CategoryArtworkId, IconName>> = {
  quran: "book-open",
  siyer: "sunrise",
  peygamberler: "compass",
  fikih: "moon",
  ahlak: "heart",
  medeniyet: "globe",
};

function PaintedCategory({
  title,
  subtitle,
  illustration,
  colors,
  footer,
  selected = false,
  onPress,
}: {
  title: string;
  subtitle: string;
  illustration: CategoryArtworkId;
  colors: readonly [string, string, string];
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
        borderColor: selected ? c.gold : theme.border,
        borderWidth: selected ? 2 : 1,
        boxShadow: shadows.card,
      }}
    >
      <LinearGradient
        colors={colors}
        style={{ flex: 1, padding: 16, paddingTop: 16, gap: 10 }}
      >
        <BrandMotif />
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: "#FFFFFF12",
            borderWidth: 1,
            borderColor: "#F7DF9D55",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 8,
          }}
        >
          <Icon
            name={categoryIcons[illustration] ?? "bookmark"}
            color="#F7DF9D"
            size={28}
          />
        </View>
        <Txt
          testID={`category-title-${illustration}`}
          size={width < 360 ? 14 : 16}
          weight="semibold"
          color={c.white}
          style={{
            minHeight: fontScale > 1.3 ? undefined : width < 360 ? 60 : 44,
          }}
        >
          {title}
        </Txt>
        <Txt size={12} color="#FFFFFFDD">
          {subtitle}
        </Txt>
        {footer && (
          <Txt size={11} color="#F7DF9D">
            {footer}
          </Txt>
        )}
        <View style={{ position: "absolute", top: 14, right: 14 }}>
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: selected ? c.gold : "rgba(0,48,56,.7)",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: selected ? c.gold : "#FFE09B88",
            }}
          >
            <Icon
              name={selected ? "check" : "chevron-right"}
              color={selected ? c.deepTeal : c.white}
              size={16}
            />
          </View>
        </View>
      </LinearGradient>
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
              colors={topicVisuals[topic.artwork].colors}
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
          backgroundColor: selectedMixed ? theme.goldSurface : theme.card,
          boxShadow: selectedMixed ? shadows.categorySelected : shadows.card,
          borderWidth: 1,
          borderColor: selectedMixed ? c.mustard : theme.border,
        }}
      >
        <View style={[s.row, { gap: 12 }]}>
          <Icon
            name="shuffle"
            size={20}
            color={selectedMixed ? theme.goldInk : theme.accent}
          />
          <View style={{ flex: 1 }}>
            <Txt
              size={16}
              weight="heavy"
              color={selectedMixed ? theme.goldInk : theme.text}
            >
              {t("category.mixed")}
            </Txt>
            <Txt size={12} color={theme.muted}>
              {t("category.mixed.detail")}
            </Txt>
          </View>
          <Icon
            name={selectedMixed ? "check-circle" : "chevron-right"}
            color={selectedMixed ? theme.goldInk : theme.muted}
            size={22}
          />
        </View>
      </Tap>
    </View>
  );
}
