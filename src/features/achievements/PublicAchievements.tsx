import { badgeCopy } from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { Icon, Txt } from "../../components/ui";
import { badgeCatalog } from "../../domain/achievements/catalog";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import { SocialPlayer } from "../online/types";
import { BadgeArt } from "./BadgeArt";
/** Server-awarded badges another player chose to show, on one framed shelf. */
export function PublicAchievements({ player }: { player: SocialPlayer }) {
  const { t: tr, language } = useLanguage();
  const theme = useTheme(),
    tile = homeTile("gold", theme.dark);
  const online = badgeCatalog.filter((b) => b.group === "social");
  const earned = online.filter((b) => player.badgeIds?.includes(b.id));
  const showcase = (player.showcase ?? [])
    .map((id) => earned.find((b) => b.id === id))
    .filter((b) => !!b);
  const shown = [
    ...showcase,
    ...earned.filter((b) => !showcase.some((s) => s.id === b.id)),
  ];
  const note = !player.achievementsShared
    ? tr("badges.public.private")
    : earned.length
      ? null
      : tr("badges.public.empty");
  return (
    <View
      style={{
        padding: 14,
        gap: 12,
        borderRadius: 22,
        borderWidth: 2,
        borderColor: tile.edge,
        backgroundColor: tile.fill,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Txt
          size={17}
          face="display"
          weight="bold"
          color={tile.ink}
          accessibilityRole="header"
          style={{ flex: 1 }}
        >
          {tr("nav.badges")}
        </Txt>
        {!note && (
          <Txt size={14} weight="heavy" color={tile.ink} tabular>
            {tr("badges.public.count", {
              count: earned.length,
              total: online.length,
            })}
          </Txt>
        )}
      </View>
      {note ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon
            name={player.achievementsShared ? "award" : "lock"}
            size={20}
            color={tile.ink}
          />
          <Txt size={14} weight="semibold" color={tile.ink} style={{ flex: 1 }}>
            {note}
          </Txt>
        </View>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 12 }}>
          {shown.map((b) => (
            <View
              key={b.id}
              style={{
                width: "33.33%",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 3,
              }}
            >
              <BadgeArt badge={b} earned size={60} />
              <Txt
                size={12}
                weight="bold"
                color={tile.ink}
                style={{ textAlign: "center" }}
              >
                {badgeCopy(b, language).title}
              </Txt>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
