import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { View } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { Tap, Txt, Icon } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useInbox } from "./InboxProvider";
export function InboxBanner() {
  const { t } = useLanguage();
  const router = useRouter();
  const inbox = useInbox(),
    theme = useTheme(),
    path = usePathname();
  if (!inbox.unreadCount || path === "/online/inbox" || path === "/")
    return null;
  const latest = inbox.notifications.find((n) => !n.read);
  return (
    <View style={{ padding: 8, backgroundColor: theme.goldSurface }}>
      <Tap
        label={t("shell.inbox.unread", { count: inbox.unreadCount })}
        onPress={() => router.push("/online/inbox")}
        style={{
          flexDirection: "row",
          gap: 10,
          alignItems: "center",
          paddingHorizontal: 10,
        }}
      >
        <Icon name="bell" color={theme.goldInk} size={22} />
        <Txt
          accessibilityLiveRegion="polite"
          size={12}
          weight="bold"
          color={theme.goldInk}
          style={{ flex: 1 }}
        >
          {latest ? t(`shell.inbox.${latest.kind}`) : t("shell.inbox.any")} ·{" "}
          {inbox.unreadCount}
        </Txt>
      </Tap>
    </View>
  );
}
