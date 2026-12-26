import { useLanguage } from "../../localization/LanguageProvider";
import { presentNotificationText } from "../../localization/notification-presentation";
import React, { useState } from "react";
import { Linking } from "react-native";
import { useRouter } from "expo-router";
import { Button, Dialog, type IconName, Txt } from "../../components/ui";
import {
  type RowColor,
  SettingsGroup,
  SwitchRow,
} from "../settings/SettingsLayout";
import { useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "../online/OnlineProvider";
import { usePush } from "./PushProvider";
import { effectivePush, PushKind } from "./model";
import { nativePushSupported } from "./device";
const kinds: { key: PushKind; icon: IconName; color: RowColor }[] = [
  { key: "friends", icon: "user-plus", color: "violet" },
  { key: "invites", icon: "send", color: "blue" },
  { key: "results", icon: "award", color: "gold" },
  { key: "rooms", icon: "users", color: "teal" },
];
export function NotificationSettings() {
  const { t: tr, language } = useLanguage();
  const router = useRouter();
  const { session } = useOnlineAuth(),
    push = usePush(),
    t = useTheme(),
    [explain, setExplain] = useState(false),
    [systemError, setSystemError] = useState("");
  const effective =
    effectivePush(push.preferences, push.permission, push.available) &&
    push.registered;
  return (
    <>
      <SettingsGroup>
        <SwitchRow
          icon="bell"
          color="coral"
          title={tr("notifications.push.title")}
          value={effective}
          disabled={
            !session ||
            !push.ready ||
            push.busy ||
            !nativePushSupported ||
            !push.available
          }
          onChange={(v) => {
            if (v) setExplain(true);
            else void push.save({ enabled: false });
          }}
        />
      </SettingsGroup>
      <SettingsGroup>
        {kinds.map((k) => (
          <SwitchRow
            key={k.key}
            icon={k.icon}
            color={k.color}
            title={tr(`notifications.${k.key}.title`)}
            subtitle={tr(`notifications.${k.key}.detail`)}
            value={push.preferences[k.key]}
            disabled={!session || !push.ready || push.busy || !effective}
            onChange={(v) => void push.save({ [k.key]: v })}
          />
        ))}
      </SettingsGroup>
      {!session && (
        <>
          <Txt>{tr("notifications.signIn")}</Txt>
          <Button
            title={tr("notifications.connect")}
            onPress={() => router.push("/online")}
          />
        </>
      )}
      {!nativePushSupported && (
        <Txt size={13} color={t.muted}>
          {tr("notifications.unsupported")}
        </Txt>
      )}
      {session && push.ready && !push.available && (
        <Txt size={13} color={t.muted}>
          {tr("notifications.disabled")}
        </Txt>
      )}
      {push.permission === "denied" && (
        <>
          <Txt>{tr("notifications.denied")}</Txt>
          <Button
            title={tr("notifications.system.open")}
            variant="outline"
            onPress={() =>
              void Linking.openSettings().catch(() =>
                setSystemError(
                  tr("notifications.system.path", { app: tr("app.title") }),
                ),
              )
            }
          />
        </>
      )}
      {!!push.error && (
        <Txt accessibilityRole="alert" color={t.danger}>
          {presentNotificationText(language, push.error)}
        </Txt>
      )}
      {!!push.notice && (
        <Txt accessibilityRole="alert">
          {presentNotificationText(language, push.notice)}
        </Txt>
      )}
      {!!systemError && <Txt accessibilityRole="alert">{systemError}</Txt>}
      {!!session && (
        <Button
          title={tr("notifications.refresh")}
          variant="outline"
          disabled={push.busy}
          onPress={() => void push.refresh()}
        />
      )}
      <Dialog
        visible={explain}
        title={tr("notifications.allow.title")}
        onClose={() => setExplain(false)}
      >
        <Txt>{tr("notifications.allow.body")}</Txt>
        <Button
          title={tr("notifications.continue")}
          onPress={() => {
            setExplain(false);
            void push.save({ enabled: true }, true);
          }}
        />
        <Button
          title={tr("common.cancel")}
          variant="outline"
          onPress={() => setExplain(false)}
        />
      </Dialog>
    </>
  );
}
