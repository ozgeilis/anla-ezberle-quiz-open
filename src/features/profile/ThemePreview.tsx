import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { Image, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Avatar } from "../../components/game/Artwork";
import { Icon } from "../../components/ui";
import { useGame } from "../../storage/GameProvider";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import {
  brandColors,
  colors as c,
  fonts,
  gradients,
  themePalette,
} from "../../theme/tokens";
import { progress } from "../../domain/scoring/progress";
import { visibleDisplayName } from "./identity-display";

const brandMark = require("../../../assets/images/brand-mark.png");

export function ThemePreview({
  dark,
  compact = false,
}: {
  dark: boolean;
  compact?: boolean;
}) {
  const { t: tr } = useLanguage();
  const palette = themePalette(dark);
  const { data } = useGame();
  const { displayName } = usePlayerIdentity();
  const p = progress(data.games);
  const caption = { fontFamily: fonts.bold, fontSize: 10, color: palette.text };
  if (compact)
    return (
      <View
        accessible={false}
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={{
          width: 92,
          height: 96,
          borderRadius: 12,
          padding: 7,
          gap: 5,
          backgroundColor: palette.background,
          borderWidth: 1,
          borderColor: palette.border,
          overflow: "hidden",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Avatar variant={data.profile.avatar} size={17} />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ ...caption, fontSize: 7 }}>
              {visibleDisplayName(displayName, tr("social.player"))}
            </Text>
            <Text style={{ ...caption, fontSize: 6, color: palette.accent }}>
              {tr("player.level", { level: p.level })}
            </Text>
          </View>
        </View>
        <View
          style={{
            height: 44,
            borderRadius: 7,
            overflow: "hidden",
            backgroundColor: brandColors.deepGreen,
            justifyContent: "flex-end",
            padding: 4,
          }}
        >
          <Image
            source={brandMark}
            accessible={false}
            style={{
              position: "absolute",
              right: 4,
              top: 4,
              width: 28,
              height: 28,
              borderRadius: 6,
            }}
          />
          <Text
            numberOfLines={1}
            style={{
              fontFamily: fonts.heavy,
              fontSize: 8,
              color: c.white,
              textShadowColor: c.deepTeal,
              textShadowRadius: 2,
            }}
          >
            {tr("app.title")}
          </Text>
        </View>
        <View
          style={{
            height: 10,
            borderRadius: 4,
            backgroundColor: c.gold,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontFamily: fonts.bold, fontSize: 5, color: c.navy }}>
            {tr("prepare.start")}
          </Text>
        </View>
      </View>
    );
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{
        width: "100%",
        borderRadius: 18,
        padding: 12,
        gap: 9,
        backgroundColor: palette.background,
        borderWidth: 1,
        borderColor: palette.border,
        overflow: "hidden",
      }}
    >
      <View style={{ flexDirection: "row", gap: 7, alignItems: "center" }}>
        <Avatar variant={data.profile.avatar} size={29} />
        <View style={{ flex: 1 }}>
          <Text style={caption}>{tr("player.hello")}!</Text>
          <Text numberOfLines={1} style={{ ...caption, color: palette.accent }}>
            {visibleDisplayName(displayName, tr("social.player"))}
          </Text>
        </View>
        <Icon name="star" size={16} color={palette.goldInk} />
      </View>
      <LinearGradient
        colors={gradients.hero}
        style={{
          minHeight: 124,
          borderRadius: 14,
          padding: 12,
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <Image
          source={brandMark}
          accessible={false}
          style={{
            position: "absolute",
            right: 12,
            top: 12,
            width: 40,
            height: 40,
            borderRadius: 10,
          }}
        />
        <Text style={{ fontFamily: fonts.heavy, fontSize: 15, color: c.white }}>
          {tr("app.title.primary")}
        </Text>
        <Text style={{ fontFamily: fonts.heavy, fontSize: 24, color: c.gold }}>
          {tr("app.title.secondary")}
        </Text>
        <Text
          style={{ ...caption, color: c.white, fontSize: 9, marginBottom: 9 }}
        >
          {tr("app.slogan")}
        </Text>
        <LinearGradient
          colors={gradients.mustard}
          style={{
            borderRadius: 10,
            minHeight: 29,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 5,
          }}
        >
          <Icon name="play-circle" size={14} color={c.navy} />
          <Text style={{ ...caption, color: c.navy }}>
            {tr("prepare.start")}
          </Text>
        </LinearGradient>
      </LinearGradient>
      <View style={{ flexDirection: "row", gap: 7 }}>
        <View
          style={{
            flex: 1,
            padding: 8,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: palette.goldBorder,
            backgroundColor: palette.goldSurface,
          }}
        >
          <Text style={{ ...caption, color: palette.goldInk }}>
            {tr("player.level", { level: p.level })}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 8,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: palette.border,
            backgroundColor: palette.card,
          }}
        >
          <Text style={caption}>{p.xp} XP</Text>
        </View>
      </View>
      <View
        style={{
          height: 3,
          width: "36%",
          alignSelf: "center",
          borderRadius: 3,
          backgroundColor: brandColors.deepGreen,
          opacity: 0.8,
        }}
      />
    </View>
  );
}
