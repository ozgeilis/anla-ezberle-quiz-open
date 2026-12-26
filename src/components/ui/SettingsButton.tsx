import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Icon, Tap, Txt } from ".";
import { useTheme } from "../../theme/tokens";
import { useInbox } from "../../features/online/InboxProvider";
export function SettingsButton() {
  const router = useRouter();
  const { t } = useLanguage();
  const theme = useTheme();
  return (
    <Tap
      label={t("nav.settings")}
      onPress={() => router.push("/settings")}
      style={[
        headerButton,
        { backgroundColor: theme.panel, borderColor: "transparent" },
      ]}
    >
      <Icon name="settings" color={theme.accent} size={20} />
    </Tap>
  );
}
export function NotificationsButton() {
  const router = useRouter();
  const { t } = useLanguage();
  const theme = useTheme();
  const { unreadCount } = useInbox();
  return (
    <Tap
      label={t(unreadCount ? "nav.unread" : "nav.inbox", {
        count: unreadCount,
      })}
      onPress={() => router.push("/online/inbox")}
      style={[
        headerButton,
        { backgroundColor: theme.panel, borderColor: "transparent" },
      ]}
    >
      <Icon name="bell" color={theme.accent} size={20} />
      {unreadCount > 0 && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -5,
            right: -5,
            minWidth: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: theme.danger,
            borderWidth: 1.5,
            borderColor: theme.card,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 3,
          }}
        >
          <Txt size={11} weight="bold" color={theme.onPrimary} tabular>
            {unreadCount > 99 ? "99+" : unreadCount}
          </Txt>
        </View>
      )}
    </Tap>
  );
}
const headerButton = {
  width: 44,
  minHeight: 44,
  borderRadius: 22,
  backgroundColor: "rgba(0,67,72,.86)",
  borderWidth: 1.5,
  borderColor: "rgba(255,227,155,.65)",
  alignItems: "center",
  justifyContent: "center",
} as const;
