import {
  badgeCopy,
  localizedBadgeState,
  localizedBadgeProgress,
  presentBadgeText,
} from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import { useRouter, useLocalSearchParams } from "expo-router";
import { BackButton } from "../../components/ui/BackButton";
import React, { useState } from "react";
import { FlatList, View, useWindowDimensions } from "react-native";
import { Button, Dialog, Icon, TextAction, Txt } from "../../components/ui";
import { SettingsButton } from "../../components/ui/SettingsButton";
import { ProgressMeter } from "../../components/ui/visuals";
import { useGame } from "../../storage/GameProvider";
import { LinearGradient } from "expo-linear-gradient";
import { BrandMotif } from "../../components/ui/BrandMotif";
import { brandColors, premiumPalette, useTheme } from "../../theme/tokens";
import { useAchievements } from "./AchievementProvider";
import { BadgeCard } from "./BadgeCard";
import { BadgeArt } from "./BadgeArt";

export function AchievementsScreen() {
  const { t: tr, language, locale } = useLanguage();
  const router = useRouter();
  const { data, updateShowcase } = useGame(),
    { badges, error, refresh } = useAchievements(),
    t = useTheme();
  const paint = premiumPalette(t.dark);
  const { badge: badgeId } = useLocalSearchParams<{ badge?: string }>();
  const { fontScale, width } = useWindowDimensions();
  const [selected, setSelected] = useState<string | null>(null),
    [notice, setNotice] = useState(""),
    [saving, setSaving] = useState(false);
  const closeDetail = () => {
    setSelected(null);
    router.setParams({ badge: undefined });
  };
  const earned = badges.filter((b) => b.earned),
    badge = badges.find((b) => b.id === (selected ?? badgeId));
  const visible = [...badges].sort(
    (a, b) =>
      Number(b.earned) - Number(a.earned) ||
      Number(b.fraction > 0) - Number(a.fraction > 0),
  );
  const columns = fontScale > 1.5 ? 1 : width >= 760 ? 3 : 2;
  const selectShowcase = async (id: string) => {
    if (saving) return;
    const current = (data.showcase ?? []).filter((x) =>
      earned.some((b) => b.id === x),
    );
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    if (next.length > 3) {
      setNotice(tr("badges.showcase.limit"));
      return;
    }
    setSaving(true);
    try {
      setNotice(
        (await updateShowcase(next))
          ? tr("badges.showcase.saved")
          : tr("badges.showcase.failed"),
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: paint.canvas }}>
      <FlatList
        key={columns}
        data={visible}
        numColumns={columns}
        keyExtractor={(b) => b.id}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 24,
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
          gap: 12,
        }}
        columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
        ListHeaderComponent={
          <View style={{ gap: 20 }}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <BackButton />
              <Txt
                size={26}
                weight="semibold"
                accessibilityRole="header"
                style={{ flex: 1 }}
              >
                {tr("nav.badges")}
              </Txt>
              <SettingsButton />
            </View>
            <LinearGradient
              colors={paint.stage}
              style={{
                gap: 18,
                padding: 22,
                borderRadius: 24,
                borderWidth: 1,
                borderColor: paint.stageEdge,
                overflow: "hidden",
                marginBottom: 8,
              }}
            >
              <BrandMotif />
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: paint.stageEdge,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="award" size={26} color={brandColors.softGold} />
                </View>
                <Txt
                  size={18}
                  weight="semibold"
                  color={paint.onStage}
                  style={{ flex: 1 }}
                >
                  {tr("badges.count", {
                    earned: earned.length,
                    total: badges.length,
                  })}
                </Txt>
                <Txt size={13} weight="semibold" color={brandColors.softGold}>
                  {new Intl.NumberFormat(locale, {
                    style: "percent",
                    maximumFractionDigits: 0,
                  }).format(badges.length ? earned.length / badges.length : 0)}
                </Txt>
              </View>
              <ProgressMeter
                label={tr("badges.collection")}
                value={earned.length}
                max={badges.length}
                onJewel
              />
            </LinearGradient>
            {!!error && (
              <View>
                <Txt accessibilityRole="alert">
                  {presentBadgeText(language, error)}
                </Txt>
                <TextAction
                  title={tr("common.retry")}
                  onPress={() => void refresh()}
                />
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={{
              width: (Math.min(width, 760) - 32 - 12 * (columns - 1)) / columns,
              minWidth: 0,
            }}
          >
            <BadgeCard
              badge={item}
              onPress={() => {
                setNotice("");
                setSelected(item.id);
              }}
            />
          </View>
        )}
        ListFooterComponent={
          <Txt size={11} color={t.muted} style={{ marginTop: 8 }}>
            {tr("badges.disclaimer")}
          </Txt>
        }
      />
      {badge && (
        <Dialog
          visible
          title={badgeCopy(badge, language).title}
          onClose={closeDetail}
        >
          <View style={{ alignItems: "center", gap: 12 }}>
            <BadgeArt badge={badge} earned={badge.earned} size={104} />
            <Txt size={14} style={{ textAlign: "center" }}>
              {badgeCopy(badge, language).description}
            </Txt>
            <Txt size={13} weight="semibold" color={brandColors.softGold}>
              {localizedBadgeState(badge, language).label}
            </Txt>
          </View>
          <ProgressMeter
            label={tr("badges.progress.label", {
              title: badgeCopy(badge, language).title,
            })}
            value={Math.round(badge.fraction * 100)}
            max={100}
          />
          <Txt size={12}>{localizedBadgeProgress(badge, language)}</Txt>
          {badge.group === "social" && !badge.available && (
            <Txt size={12}>{tr("badges.signIn")}</Txt>
          )}
          {badge.earned && (
            <Button
              title={
                (data.showcase ?? []).includes(badge.id)
                  ? tr("badges.showcase.remove")
                  : tr("badges.showcase.add")
              }
              loading={saving}
              onPress={() => selectShowcase(badge.id)}
            />
          )}
          {!!notice && (
            <Txt size={12} accessibilityLiveRegion="polite">
              {presentBadgeText(language, notice)}
            </Txt>
          )}
        </Dialog>
      )}
    </View>
  );
}
