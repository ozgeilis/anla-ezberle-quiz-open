import React, { useRef, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "../../components/game/Artwork";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { avatarCatalog } from "../../domain/profile/avatars";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";

/** Bottom sheet; the choice is written only by the save button. */
export function AvatarDialog({
  onClose,
  onPicked,
}: {
  onClose: () => void;
  /** Runs once the new avatar is stored. */
  onPicked?: () => void;
}) {
  const { t: tr } = useLanguage();
  const { data, updateProfile } = useGame();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const [chosen, setChosen] = useState(data.profile.avatar);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const close = () => {
    if (!lock.current) onClose();
  };
  const save = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      if (await updateProfile({ avatar: chosen })) {
        onPicked?.();
        onClose();
      } else setError(tr("appearance.error.retry"));
    } catch {
      setError(tr("appearance.error.retry"));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const cell = Math.floor((Math.min(width, 560) - 32 - 36) / 4);
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
          alignItems: "center",
          paddingTop: Math.max(24, insets.top),
          backgroundColor: "rgba(9,18,44,0.62)",
        }}
      >
        <Pressable
          accessibilityLabel={tr("common.close")}
          accessibilityRole="button"
          onPress={close}
          disabled={busy}
          style={{ position: "absolute", inset: 0 }}
        />
        <View
          accessibilityViewIsModal
          role="dialog"
          aria-modal
          accessibilityLabel={tr("avatar.selection")}
          style={{
            width: "100%",
            maxWidth: 560,
            maxHeight: height - Math.max(24, insets.top),
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            backgroundColor: theme.card,
            paddingTop: 10,
            paddingBottom: Math.max(16, insets.bottom),
          }}
        >
          <View
            style={{
              alignSelf: "center",
              width: 42,
              height: 5,
              borderRadius: 3,
              backgroundColor: theme.border,
            }}
          />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <Txt
              accessibilityRole="header"
              size={20}
              face="display"
              weight="bold"
              style={{ flex: 1 }}
            >
              {tr("avatar.title")}
            </Txt>
            <Tap
              label={tr("common.cancel")}
              onPress={close}
              disabled={busy}
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: theme.panel,
              }}
            >
              <Icon name="x" color={theme.text} />
            </Tap>
          </View>
          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 20 }}
          >
            <View style={{ alignItems: "center", gap: 8 }}>
              <Avatar variant={chosen} size={104} />
              <Txt size={17} weight="bold">
                {tr(
                  `avatar.${avatarCatalog.find((a) => a.id === chosen)?.id ?? 0}`,
                )}
              </Txt>
            </View>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={tr("avatar.selection")}
              style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}
            >
              {avatarCatalog.map((avatar) => {
                const selected = chosen === avatar.id;
                return (
                  <Tap
                    key={avatar.id}
                    role="radio"
                    label={tr(`avatar.${avatar.id}`)}
                    selected={selected}
                    disabled={busy}
                    onPress={() => {
                      setChosen(avatar.id);
                      setError("");
                    }}
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: 20,
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: 3,
                      borderColor: selected ? "#6A45E8" : "transparent",
                      backgroundColor: selected
                        ? theme.violetSurface
                        : theme.panel,
                    }}
                  >
                    <Avatar variant={avatar.id} size={cell - 20} />
                  </Tap>
                );
              })}
            </View>
            {!!error && (
              <Txt
                accessibilityRole="alert"
                accessibilityLiveRegion="assertive"
                color={theme.danger}
              >
                {error}
              </Txt>
            )}
          </ScrollView>
          <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
            <Button
              title={busy ? tr("common.saving") : tr("common.save")}
              disabled={busy}
              onPress={() => void save()}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
