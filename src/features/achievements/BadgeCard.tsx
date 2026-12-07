import {
  badgeCopy,
  localizedBadgeState,
  localizedBadgeProgress,
} from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { Tap, Txt } from "../../components/ui";
import { ProgressMeter } from "../../components/ui/visuals";
import type { BadgeState } from "../../domain/achievements/evaluate";
import { premiumPalette, useTheme } from "../../theme/tokens";
import { BadgeArt } from "./BadgeArt";
export const BadgeCard = React.memo(function BadgeCard({
  badge: b,
  onPress,
}: {
  badge: BadgeState;
  onPress: () => void;
}) {
  const { t: tr, language } = useLanguage();
  const t = useTheme(),
    state = localizedBadgeState(b, language);
  const paint = premiumPalette(t.dark);
  return (
    <Tap
      fill
      label={tr("badges.details", {
        title: badgeCopy(b, language).title,
        state: state.label,
        progress: localizedBadgeProgress(b, language),
      })}
      onPress={onPress}
      style={{
        flex: 1,
        borderRadius: 24,
        padding: 16,
        gap: 8,
        borderWidth: 1,
        borderColor: b.earned ? t.goldBorder : paint.edge,
        backgroundColor: paint.paper,
      }}
    >
      <View testID={`badge-${b.id}`} style={{ flex: 1, gap: 8 }}>
        <View
          style={{
            alignItems: "center",
            paddingVertical: 10,
            borderRadius: 16,
            backgroundColor: paint.inset,
          }}
        >
          <BadgeArt badge={b} earned={b.earned} size={80} />
        </View>
        <Txt size={14} weight="bold">
          {badgeCopy(b, language).title}
        </Txt>
        <Txt size={12} color={paint.muted}>
          {badgeCopy(b, language).description}
        </Txt>
        <View style={{ marginTop: "auto", gap: 4 }}>
          <ProgressMeter
            label={tr("badges.progress.label", {
              title: badgeCopy(b, language).title,
            })}
            value={Math.round(b.fraction * 100)}
            max={100}
          />
          <Txt size={12} color={paint.muted}>
            {localizedBadgeProgress(b, language)} · {state.label}
          </Txt>
        </View>
      </View>
    </Tap>
  );
});
