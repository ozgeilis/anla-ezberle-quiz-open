import { useLanguage } from "../../localization/LanguageProvider";
import { presentNotificationText } from "../../localization/notification-presentation";
import React, { useState } from "react";
import { Linking, Switch, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Card, Dialog, Icon, IconName, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "../online/OnlineProvider";
import { usePush } from "./PushProvider";
import { effectivePush, PushKind } from "./model";
import { nativePushSupported } from "./device";
const kinds: {
  key: PushKind;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    key: "friends",
    title: "Arkadaşlık İstekleri",
    description: "Yeni arkadaşlık isteği geldiğinde haber al.",
    icon: "user-plus",
  },
  {
    key: "invites",
    title: "Oyun Davetleri",
    description: "Arkadaşların seni yarışmaya davet ettiğinde haber al.",
    icon: "send",
  },
  {
    key: "results",
    title: "Maç Sonuçları",
    description: "Çevrimiçi yarışmanın sonucu hazır olduğunda haber al.",
    icon: "award",
  },
  {
    key: "rooms",
    title: "Oda Bildirimleri",
    description: "Katıldığın odada oyun başladığında haber al.",
    icon: "users",
  },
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
  const row = (
    title: string,
    description: string,
    icon: IconName,
    value: boolean,
    disabled: boolean,
    change: (v: boolean) => void,
  ) => (
    <View
      key={title}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderColor: t.border,
      }}
    >
      <Icon name={icon} size={19} color={t.accent} />
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Txt weight="bold" size={14}>
          {title}
        </Txt>
        <Txt size={12} color={t.muted}>
          {description}
        </Txt>
      </View>
      <Switch
        accessibilityLabel={title}
        accessibilityHint={description}
        disabled={disabled}
        value={value}
        onValueChange={change}
        trackColor={{ false: t.border, true: disabled ? t.border : t.accent }}
      />
    </View>
  );
  return (
    <>
      <Card style={{ gap: 4 }}>
        {row(
          tr("notifications.push.title"),
          tr("notifications.push.detail"),
          "bell",
          effective,
          !session ||
            !push.ready ||
            push.busy ||
            !nativePushSupported ||
            !push.available,
          (v) => {
            if (v) setExplain(true);
            else void push.save({ enabled: false });
          },
        )}
        {kinds.map((k) =>
          row(
            tr(`notifications.${k.key}.title`),
            tr(`notifications.${k.key}.detail`),
            k.icon,
            push.preferences[k.key],
            !session || !push.ready || push.busy || !effective,
            (v) => void push.save({ [k.key]: v }),
          ),
        )}
      </Card>
      <Txt size={12} color={t.muted}>
        {tr("notifications.preferences")}
      </Txt>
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
