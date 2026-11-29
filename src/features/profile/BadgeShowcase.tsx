import { badgeCopy } from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Card, Tap, TextAction, Txt } from "../../components/ui";
import { BadgeArt } from "../achievements/BadgeArt";
import { useAchievements } from "../achievements/AchievementProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { showcaseBadges } from "../achievements/presentation";
import { useTheme } from "../../theme/tokens";
export function BadgeShowcase() {
  const { t: tr, language } = useLanguage();
  const router = useRouter();
  const { badges } = useAchievements(),
    { data } = useGameLibrary(),
    t = useTheme();
  const preview = showcaseBadges(badges, data.showcase ?? []);
  return (
    <Card style={{ gap: 12, padding: 12, borderColor: t.goldBorder }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <Txt
          size={18}
          weight="bold"
          accessibilityRole="header"
          style={{ flexGrow: 1 }}
        >
          {tr("badges.showcase")}
        </Txt>
        <TextAction
          title={tr("profile.viewAll")}
          onPress={() => router.push("/achievements")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {preview.map((b) => (
          <Tap
            key={b.id}
            label={tr("badges.open", { title: badgeCopy(b, language).title })}
            onPress={() =>
              router.push({
                pathname: "/achievements",
                params: { badge: b.id },
              })
            }
            style={{
              flex: 1,
              minWidth: 0,
              alignItems: "center",
              gap: 8,
              paddingVertical: 4,
            }}
          >
            <BadgeArt badge={b} earned size={66} />
            <Txt size={11} style={{ textAlign: "center" }}>
              {badgeCopy(b, language).title}
            </Txt>
          </Tap>
        ))}
      </View>
      {!preview.length && (
        <Txt size={12} color={t.muted}>
          {tr("badges.showcase.empty")}
        </Txt>
      )}
    </Card>
  );
}
