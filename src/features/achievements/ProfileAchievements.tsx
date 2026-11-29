import {
  badgeCopy,
  presentBadgeText,
} from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useRef, useState } from "react";
import { Switch, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Card, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useGame } from "../../storage/GameProvider";
import { useAchievements } from "./AchievementProvider";
import { showcaseBadges } from "./presentation";
import { BadgeArt } from "./BadgeArt";
export function ProfileAchievements({
  editable = false,
}: {
  editable?: boolean;
}) {
  const { t: tr, language } = useLanguage();
  const router = useRouter();
  const { data } = useGame(),
    { badges, social, saveSharing, error } = useAchievements(),
    theme = useTheme();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const lock = useRef(false);
  const preview = showcaseBadges(badges, data.showcase ?? []);
  const earned = badges.filter((b) => b.earned);
  const save = async (shared: boolean, ids: string[]) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await saveSharing(shared, ids);
      setMessage(tr("badges.social.saved"));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : tr("badges.social.failed"));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <Card
      style={{ gap: 12, marginBottom: 0, backgroundColor: theme.mintSurface }}
    >
      <Txt size={18} weight="bold">
        {tr("badges.showcase")} · {earned.length} / {badges.length}
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {preview.map((b) => (
          <View
            key={b.id}
            style={{ flex: 1, minWidth: 80, alignItems: "center", gap: 5 }}
          >
            <BadgeArt badge={b} earned size={65} />
            <Txt size={11} style={{ textAlign: "center" }}>
              {badgeCopy(b, language).title}
            </Txt>
          </View>
        ))}
      </View>
      {!preview.length && (
        <Txt color={theme.muted}>{tr("badges.showcase.choose")}</Txt>
      )}
      <Button
        title={tr("badges.album.open")}
        variant="outline"
        onPress={() => router.push("/achievements")}
      />
      {social && editable && (
        <>
          <Txt weight="bold">{tr("badges.social.collection")}</Txt>
          <Txt size={12} color={theme.muted}>
            {tr("badges.social.privacy", { count: social.earned.length })}
          </Txt>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Txt style={{ flex: 1 }}>{tr("badges.social.share")}</Txt>
            <Switch
              accessibilityLabel={tr("badges.social.share")}
              disabled={busy}
              value={social.shared}
              onValueChange={(v) => void save(v, social.showcase)}
            />
          </View>
          <Txt size={12}>{tr("badges.social.choose")}</Txt>
          {badges
            .filter((b) => b.group === "social" && b.earned)
            .map((b) => (
              <Button
                key={b.id}
                title={`${social.showcase.includes(b.id) ? "✓ " : ""}${badgeCopy(b, language).title}`}
                variant="outline"
                disabled={busy}
                onPress={() => {
                  const next = social.showcase.includes(b.id)
                    ? social.showcase.filter((id) => id !== b.id)
                    : [...social.showcase, b.id];
                  if (next.length > 3) {
                    setMessage(tr("badges.social.limit"));
                    return;
                  }
                  void save(social.shared, next);
                }}
              />
            ))}
        </>
      )}
      {!!error && (
        <Txt accessibilityRole="alert">{presentBadgeText(language, error)}</Txt>
      )}
      {!!message && (
        <Txt accessibilityLiveRegion="polite">
          {presentBadgeText(language, message)}
        </Txt>
      )}
    </Card>
  );
}
