import { useLanguage } from "../../localization/LanguageProvider";
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { View } from "react-native";
import { Icon, Txt } from "../../components/ui";
import type { Feedback } from "../../components/ui/FeedbackDialog";
import { useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "../online/OnlineProvider";
import { SettingRow, SettingsGroup } from "./SettingsLayout";

export function AccountSettings({
  setFeedback,
}: {
  setFeedback: React.Dispatch<React.SetStateAction<Feedback | null>>;
}) {
  const { t: translate } = useLanguage();
  const router = useRouter();
  const auth = useOnlineAuth(),
    t = useTheme();
  const [busy, setBusy] = useState(false);
  const verified = !!auth.session?.user.email_confirmed_at;
  const signOut = () => {
    setBusy(true);
    void auth
      .signOut()
      .then(() =>
        setFeedback({
          tone: "information",
          title: translate("account.signedOut"),
          message: translate("account.localPreserved"),
        }),
      )
      .catch(() =>
        setFeedback({
          tone: "error",
          title: translate("account.signOut.failed"),
          message: translate("account.connection"),
        }),
      )
      .finally(() => setBusy(false));
  };
  return (
    <>
      {auth.session ? (
        <>
          <View
            style={{
              alignItems: "center",
              gap: 8,
              padding: 20,
              borderRadius: 20,
              backgroundColor: t.card,
            }}
          >
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: verified ? "#178A4C" : "#C77700",
              }}
            >
              <Icon
                name={verified ? "check" : "mail"}
                size={28}
                color="#FFFFFF"
              />
            </View>
            <Txt
              size={17}
              weight="bold"
              numberOfLines={1}
              ellipsizeMode="middle"
              style={{ maxWidth: "100%" }}
            >
              {auth.session.user.email}
            </Txt>
            <Txt size={14} color={t.muted}>
              {translate(verified ? "account.verified" : "account.unverified")}
            </Txt>
          </View>
          <SettingsGroup>
            <SettingRow
              icon="key"
              color="blue"
              title={translate("account.resetPassword")}
              onPress={() => router.push("/online/forgot-password")}
            />
            {!verified && (
              <SettingRow
                icon="mail"
                color="gold"
                title={translate("account.verifyEmail")}
                onPress={() => router.push("/online/verify-email")}
              />
            )}
            <SettingRow
              icon="log-out"
              color="slate"
              title={translate(busy ? "account.signingOut" : "account.signOut")}
              disabled={busy}
              onPress={signOut}
              trailing={<View />}
            />
          </SettingsGroup>
        </>
      ) : (
        <SettingsGroup
          title={translate("account.guest")}
          footer={translate("account.localGuest")}
        >
          <SettingRow
            icon="log-in"
            color="blue"
            title={translate("account.connect")}
            onPress={() => router.push("/online")}
          />
          <SettingRow
            icon="mail"
            color="gold"
            title={translate("account.verifyEmail")}
            onPress={() => router.push("/online/verify-email")}
          />
        </SettingsGroup>
      )}
      <SettingsGroup footer={translate("account.deletion.detail")}>
        <SettingRow
          icon="trash-2"
          tone="danger"
          title={translate("delete.title")}
          onPress={() => router.push("/account-delete")}
        />
      </SettingsGroup>
    </>
  );
}
