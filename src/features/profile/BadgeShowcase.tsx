import { badgeCopy } from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Icon, Tap, TextAction, Txt } from "../../components/ui";
import { BadgeArt } from "../achievements/BadgeArt";
import { useAchievements } from "../achievements/AchievementProvider";
import { useGameLibrary } from "../../storage/GameProvider";
import { showcaseBadges } from "../achievements/presentation";
import { brandColors, premiumPalette, useTheme } from "../../theme/tokens";
export function BadgeShowcase() {
  const { t: tr, language } = useLanguage();
  const router = useRouter();
  const { badges } = useAchievements(),
    { data } = useGameLibrary(),
    t = useTheme();
  const paint = premiumPalette(t.dark);
  const preview = showcaseBadges(badges, data.showcase ?? []);
  return (
    <View
      style={{
        gap: 18,
        padding: 20,
        backgroundColor: paint.paper,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: paint.edge,
      }}
    >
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
          weight="semibold"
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
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
        }}
      >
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
              flexGrow: 1,
              flexBasis: 80,
              maxWidth: 160,
              minWidth: 0,
              alignItems: "center",
              gap: 8,
              paddingVertical: 4,
            }}
          >
            <View
              style={{
                alignItems: "center",
                width: "100%",
                paddingVertical: 10,
                borderRadius: 20,
                backgroundColor: paint.inset,
                borderWidth: 1,
                borderColor: paint.edge,
              }}
            >
              <BadgeArt badge={b} earned size={76} />
              <View
                style={{
                  height: 2,
                  width: 36,
                  backgroundColor: brandColors.gold,
                  borderRadius: 1,
                }}
              />
            </View>
            <Txt size={12} weight="semibold" style={{ textAlign: "center" }}>
              {badgeCopy(b, language).title}
            </Txt>
          </Tap>
        ))}
      </View>
      {!preview.length && (
        <View
          style={{
            padding: 18,
            gap: 10,
            alignItems: "center",
            backgroundColor: paint.inset,
            borderRadius: 16,
          }}
        >
          <Icon name="award" size={30} color={paint.goldInk} />
          <Txt size={13} color={paint.muted} style={{ textAlign: "center" }}>
            {tr("badges.showcase.empty")}
          </Txt>
        </View>
      )}
    </View>
  );
}
