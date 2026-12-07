import React from "react";
import { Image, View } from "react-native";
import { Icon, Txt } from "../../components/ui";
import { gameArt } from "../../components/game/GameIllustration";
import type { BadgeDefinition } from "../../domain/achievements/catalog";
import { useTheme } from "../../theme/tokens";
/** Approved three-pin family mapped to existing catalogue groups; IDs/rules unchanged. */
export function BadgeArt({
  badge,
  size = 112,
  earned = false,
}: {
  badge: BadgeDefinition;
  size?: number;
  earned?: boolean;
}) {
  const t = useTheme();
  const index =
    badge.group === "category"
      ? 0
      : badge.group === "social"
        ? 1
        : badge.id.includes("streak")
          ? 2
          : badge.icon === "book-open"
            ? 0
            : badge.icon === "compass"
              ? 1
              : 2;
  return (
    <View
      accessible={false}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    >
      <View
        style={{
          width: size,
          height: size,
          overflow: "hidden",
          opacity: earned ? 1 : 0.35,
        }}
      >
        <Image
          source={gameArt.badges}
          resizeMode="contain"
          accessible={false}
          style={{
            position: "absolute",
            left: -index * size,
            width: size * 3,
            height: size,
          }}
        />
      </View>
      {!earned && (
        <View
          style={{
            position: "absolute",
            right: 0,
            bottom: 2,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: t.card,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="lock" size={12} color={t.muted} />
        </View>
      )}
      {!!badge.tier && (
        <View
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            paddingHorizontal: 5,
            borderRadius: 5,
            backgroundColor: t.card,
          }}
        >
          <Txt size={9} weight="semibold" color={t.muted}>
            {
              { bronze: "I", silver: "II", gold: "III", diamond: "IV" }[
                badge.tier
              ]
            }
          </Txt>
        </View>
      )}
    </View>
  );
}
