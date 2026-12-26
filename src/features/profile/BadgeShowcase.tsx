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
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
export function BadgeShowcase() {
  const { t: tr, language } = useLanguage();
  const router = useRouter();
  const { badges } = useAchievements(),
    { data } = useGameLibrary(),
    t = useTheme();
  const tile = homeTile("gold", t.dark);
  const preview = showcaseBadges(badges, data.showcase ?? []);
  return (
    <View
      style={{
        gap: 12,
        padding: 16,
        backgroundColor: tile.fill,
        borderRadius: 26,
        borderWidth: 2,
        borderColor: tile.edge,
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
          size={21}
          face="display"
          weight="bold"
          color={tile.ink}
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
          justifyContent: "center",
          gap: 10,
        }}
      >
        {preview.map((b) => (
          <View key={b.id} style={{ flex: 1, minWidth: 0, maxWidth: 160 }}>
            <Tap
              label={tr("badges.open", { title: badgeCopy(b, language).title })}
              onPress={() =>
                router.push({
                  pathname: "/achievements",
                  params: { badge: b.id },
                })
              }
              style={{
                alignItems: "center",
                gap: 8,
              }}
            >
              <View
                style={{
                  alignItems: "center",
                  width: "100%",
                  paddingVertical: 10,
                  borderRadius: 20,
                  backgroundColor: t.dark ? "#2B2412" : "#FFFFFF",
                  borderWidth: 2,
                  borderColor: tile.edge,
                }}
              >
                <BadgeArt badge={b} earned size={76} />
              </View>
              <Txt
                size={13}
                weight="bold"
                color={tile.ink}
                style={{ textAlign: "center" }}
              >
                {badgeCopy(b, language).title}
              </Txt>
            </Tap>
          </View>
        ))}
      </View>
      {!preview.length && (
        <View
          style={{
            padding: 18,
            gap: 10,
            alignItems: "center",
            backgroundColor: "transparent",
            borderRadius: 16,
          }}
        >
          <Icon name="award" size={30} color={tile.ink} />
          <Txt size={13} color={tile.ink} style={{ textAlign: "center" }}>
            {tr("badges.showcase.empty")}
          </Txt>
        </View>
      )}
    </View>
  );
}
