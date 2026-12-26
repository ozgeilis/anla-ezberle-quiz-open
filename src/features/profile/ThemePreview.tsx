import React from "react";
import { Image, Text, View } from "react-native";
import { Avatar } from "../../components/game/Artwork";
import { gameArt } from "../../components/game/GameIllustration";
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
        width: compact ? 92 : "100%",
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
          gap: 4,
        }}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <Text
            style={{
              fontFamily: displayFonts.semibold,
              color: palette.text,
              fontSize: compact ? 9 : 22,
            }}
          >
            {t("premium.headline")}
          </Text>
          {!compact && (
            <Text style={[caption, { color: palette.muted }]}>
              {t("premium.detail")}
            </Text>
          )}
        </View>
        <Image
          source={gameArt.hero}
          resizeMode="contain"
          style={{ width: compact ? 40 : 112, height: compact ? 50 : 126 }}
        />
      </View>
      <View
        style={{
          minHeight: compact ? 14 : 34,
          borderRadius: compact ? 4 : 10,
          backgroundColor: palette.primary,
          alignItems: "center",
          justifyContent: "center",
          padding: 4,
        }}
      >
        <Text
          style={[
            caption,
            { fontFamily: fonts.semibold, color: palette.onPrimary },
          ]}
        >
          {t("home.play")}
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
