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
import { homeTile } from "../../theme/palette";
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
  const paint = premiumPalette(t.dark),
    gold = homeTile("gold", t.dark);
  const ink = b.earned ? gold.ink : undefined,
    quiet = b.earned ? gold.ink : paint.muted;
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
        borderWidth: 2,
        borderColor: b.earned ? gold.edge : t.dark ? "#4C6088" : "#C3CCDF",
        backgroundColor: b.earned ? gold.fill : paint.paper,
      }}
    >
      <View testID={`badge-${b.id}`} style={{ flex: 1, gap: 8 }}>
        <View
          style={{
            alignItems: "center",
            paddingVertical: 4,
          }}
        >
          <BadgeArt badge={b} earned={b.earned} size={96} />
        </View>
        <Txt size={16} weight="heavy" color={ink}>
          {badgeCopy(b, language).title}
        </Txt>
        <Txt size={13} color={quiet}>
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
          <Txt size={12} weight="bold" color={quiet}>
            {localizedBadgeProgress(b, language)} · {state.label}
          </Txt>
        </View>
      </View>
    </Tap>
  );
});
