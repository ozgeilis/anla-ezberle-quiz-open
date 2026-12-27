import {
  badgeCopy,
  presentBadgeText,
} from "../../localization/badge-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useRef, useState } from "react";
import { View } from "react-native";
import { Tap, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useAchievements } from "./AchievementProvider";
import { SettingsGroup, SwitchRow } from "../settings/SettingsLayout";
import { BadgeArt } from "./BadgeArt";
/** Which online badges other players may see. */
export function ProfileAchievements() {
  const { t: tr, language } = useLanguage();
  const { badges, social, saveSharing, error } = useAchievements(),
    theme = useTheme();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const lock = useRef(false);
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
  if (!social) return null;
  const online = earned.filter((b) => b.group === "social");
  return (
    <>
      <SettingsGroup
        title={tr("badges.social.collection")}
        footer={tr("badges.social.privacy", { count: social.earned.length })}
      >
        <SwitchRow
          icon="award"
          color="gold"
          title={tr("badges.social.share")}
          value={social.shared}
          disabled={busy}
          onChange={(v) => void save(v, social.showcase)}
        />
      </SettingsGroup>
      {!!online.length && (
        <View style={{ gap: 10 }}>
          <Txt
            size={14}
            weight="semibold"
            color={theme.muted}
            style={{ paddingHorizontal: 16 }}
          >
            {tr("badges.social.choose")}
          </Txt>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {online.map((b) => {
              const chosen = social.showcase.includes(b.id);
              const { title } = badgeCopy(b, language);
              return (
                <Tap
                  key={b.id}
                  label={`${chosen ? "✓ " : ""}${title}`}
                  selected={chosen}
                  disabled={busy}
                  onPress={() => {
                    const next = chosen
                      ? social.showcase.filter((id) => id !== b.id)
                      : [...social.showcase, b.id];
                    if (next.length > 3) {
                      setMessage(tr("badges.social.limit"));
                      return;
                    }
                    void save(social.shared, next);
                  }}
                  style={{
                    width: 104,
                    alignItems: "center",
                    gap: 6,
                    padding: 10,
                    borderRadius: 20,
                    borderWidth: 2.5,
                    borderColor: chosen ? "#6A45E8" : "transparent",
                    backgroundColor: theme.card,
                  }}
                >
                  <BadgeArt badge={b} earned size={58} />
                  <Txt
                    size={12}
                    weight="semibold"
                    style={{ textAlign: "center" }}
                  >
                    {title}
                  </Txt>
                </Tap>
              );
            })}
          </View>
        </View>
      )}
      {!!error && (
        <Txt accessibilityRole="alert">{presentBadgeText(language, error)}</Txt>
      )}
      {!!message && (
        <Txt accessibilityLiveRegion="polite">
          {presentBadgeText(language, message)}
        </Txt>
      )}
    </>
  );
}
