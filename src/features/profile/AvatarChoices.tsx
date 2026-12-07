import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { Avatar } from "../../components/game/Artwork";
import { Icon, Tap, Txt } from "../../components/ui";
import { avatarCatalog } from "../../domain/profile/avatars";
import { colors as c, shadows, useTheme } from "../../theme/tokens";

export function AvatarChoices({
  selectedAvatar,
  wide,
  busy,
  onSelect,
}: {
  selectedAvatar: number;
  wide: boolean;
  busy: boolean;
  onSelect: (avatar: number) => void;
}) {
  const { t: tr } = useLanguage();
  const theme = useTheme();
  return (
    <>
      <View
        style={{
          padding: 16,
          backgroundColor: theme.mintSurface,
          borderRadius: 21,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
        }}
      >
        <View
          style={{
            padding: 4,
            borderRadius: 50,
            borderWidth: 2,
            borderColor: theme.accent,
            backgroundColor: "rgba(255,255,255,.12)",
          }}
        >
          <Avatar variant={selectedAvatar} size={76} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Txt size={10} color={theme.muted} weight="bold">
            {tr("avatar.selected")}
          </Txt>
          <Txt size={18} color={theme.text} weight="heavy">
            {tr(
              `avatar.${avatarCatalog.find((a) => a.id === selectedAvatar)?.id ?? 0}`,
            )}
          </Txt>
          <Txt size={12} color={theme.accent}>
            {tr("avatar.choice")}
          </Txt>
        </View>
      </View>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={tr("avatar.selection")}
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
          justifyContent: "center",
        }}
      >
        {avatarCatalog.map((avatar) => {
          const selected = selectedAvatar === avatar.id;
          return (
            <Tap
              key={avatar.id}
              role="radio"
              label={tr(`avatar.${avatar.id}`)}
              selected={selected}
              disabled={busy}
              onPress={() => onSelect(avatar.id)}
              style={{
                width: wide ? 102 : 78,
                height: wide ? 102 : 78,
                borderRadius: 20,
                padding: 6,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: selected ? theme.mintSurface : theme.card,
                borderColor: selected ? theme.accent : theme.border,
                borderWidth: 2,
                boxShadow: selected ? shadows.selected : shadows.card,
              }}
            >
              <Avatar variant={avatar.id} size={wide ? 74 : 62} />
              {selected && (
                <View
                  style={{
                    position: "absolute",
                    top: 3,
                    right: 3,
                    backgroundColor: c.gold,
                    borderRadius: 12,
                    padding: 3,
                  }}
                >
                  <Icon name="check" size={13} color={c.navy} />
                </View>
              )}
            </Tap>
          );
        })}
      </View>
      <Txt size={12} color={theme.muted}>
        {tr("avatar.syncHint")}
      </Txt>
    </>
  );
}
