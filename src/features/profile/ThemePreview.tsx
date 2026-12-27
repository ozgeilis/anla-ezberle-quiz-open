import React from "react";
import { Image, Text, View } from "react-native";
import { Avatar } from "../../components/game/Artwork";
import { journeyArt } from "../journey/JourneyArt";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGame } from "../../storage/GameProvider";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { displayFonts, fonts, themePalette } from "../../theme/tokens";
import { progress } from "../../domain/scoring/progress";
import { visibleDisplayName } from "./identity-display";

/** A non-interactive miniature of the actual home art direction. */
export function ThemePreview({
  dark,
  compact = false,
}: {
  dark: boolean;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const palette = themePalette(dark);
  const { data } = useGame();
  const { displayName } = usePlayerIdentity();
  const p = progress(data.games);
  const caption = {
    fontFamily: fonts.medium,
    fontSize: compact ? 7 : 11,
    color: palette.text,
  };
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{
        width: "100%",
        borderRadius: compact ? 12 : 18,
        padding: compact ? 7 : 16,
        gap: compact ? 5 : 12,
        backgroundColor: palette.background,
        borderWidth: 1,
        borderColor: palette.border,
        overflow: "hidden",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
        <Avatar variant={data.profile.avatar} size={compact ? 17 : 28} />
        <Text numberOfLines={1} style={[caption, { flex: 1 }]}>
          {visibleDisplayName(displayName, t("social.player"))}
        </Text>
      </View>
      <View
        style={{
          minHeight: compact ? 50 : 126,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
        }}
      >
        {!compact && (
          <View style={{ flex: 1, gap: 6 }}>
            <Text
              style={{
                fontFamily: displayFonts.semibold,
                color: palette.text,
                fontSize: 22,
              }}
            >
              {t("journey.begin")}
            </Text>
            <Text style={[caption, { color: palette.muted }]}>
              {t("journey.of", { stage: 1, total: 100 })}
            </Text>
          </View>
        )}
        <Image
          source={journeyArt.hero}
          resizeMode="contain"
          style={{ width: compact ? 58 : 112, height: compact ? 50 : 126 }}
        />
      </View>
      <View
        style={{
          minHeight: compact ? 14 : 34,
          borderRadius: compact ? 4 : 10,
          backgroundColor: "#FF8C74",
          alignItems: "center",
          justifyContent: "center",
          padding: 4,
        }}
      >
        <Text
          style={[caption, { fontFamily: fonts.semibold, color: "#222D3E" }]}
        >
          {t("journey.continue")}
        </Text>
      </View>
      {!compact && (
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={caption}>{t("player.level", { level: p.level })}</Text>
          <Text style={caption}>{p.xp} XP</Text>
        </View>
      )}
    </View>
  );
}
