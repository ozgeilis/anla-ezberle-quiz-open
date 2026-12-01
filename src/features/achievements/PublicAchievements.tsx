import { badgeCopy } from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { Txt } from "../../components/ui";
import { badgeCatalog } from "../../domain/achievements/catalog";
import { SocialPlayer } from "../online/types";
import { BadgeArt } from "./BadgeArt";
export function PublicAchievements({ player }: { player: SocialPlayer }) {
  const { t: tr, language } = useLanguage();
  const earned = badgeCatalog.filter(
    (b) => b.group === "social" && player.badgeIds?.includes(b.id),
  );
  const showcase = (player.showcase ?? [])
    .map((id) => earned.find((b) => b.id === id))
    .filter((b) => !!b);
  return (
    <View style={{ gap: 8 }}>
      {player.achievementsShared ? (
        <>
          <Txt size={12}>
            {tr("badges.public.count", { count: earned.length })}
          </Txt>
          {(showcase.length ? showcase : earned).map((b) => (
            <View
              key={b.id}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <BadgeArt badge={b} earned size={37} />
              <View style={{ flex: 1 }}>
                <Txt size={12} weight="bold">
                  {badgeCopy(b, language).title}
                </Txt>
                <Txt size={11}>{badgeCopy(b, language).description}</Txt>
              </View>
            </View>
          ))}
          {showcase.length > 0 && earned.length > showcase.length && (
            <Txt size={11}>
              {tr("badges.public.other")}{" "}
              {earned
                .filter((b) => !showcase.some((s) => s.id === b.id))
                .map((b) => badgeCopy(b, language).title)
                .join(", ")}
            </Txt>
          )}
          {!earned.length && <Txt size={12}>{tr("badges.public.empty")}</Txt>}
        </>
      ) : (
        <Txt size={12}>{tr("badges.public.private")}</Txt>
      )}
    </View>
  );
}
