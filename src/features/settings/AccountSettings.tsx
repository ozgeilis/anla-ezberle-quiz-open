import { useLanguage } from "../../localization/LanguageProvider";
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { Button, Card, Txt } from "../../components/ui";
import type { Feedback } from "../../components/ui/FeedbackDialog";
import { useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "../online/OnlineProvider";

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
  return (
    <>
      <Card style={{ gap: 12 }}>
        <Txt size={18} weight="semibold" accessibilityRole="header">
          {auth.session
            ? translate("account.online")
            : translate("account.guest")}
        </Txt>
        {auth.session ? (
          <>
            <Txt numberOfLines={1} ellipsizeMode="middle">
              {auth.session.user.email}
            </Txt>
            <Txt size={13} color={t.muted}>
              {auth.session.user.email_confirmed_at
                ? translate("account.verified")
                : translate("account.unverified")}
            </Txt>
            <Button
              title={translate("account.resetPassword")}
              variant="outline"
              onPress={() => router.push("/online/forgot-password")}
            />
            <Button
              title={
                busy
                  ? translate("account.signingOut")
                  : translate("account.signOut")
              }
              variant="outline"
              disabled={busy}
              onPress={() => {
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
              }}
            />
          </>
        ) : (
          <>
            <Txt size={14} color={t.muted}>
              {translate("account.localGuest")}
            </Txt>
            <Button
              title={translate("account.connect")}
              onPress={() => router.push("/online")}
            />
          </>
        )}
        <Button
          title={translate("account.verifyEmail")}
          variant="outline"
          onPress={() => router.push("/online/verify-email")}
        />
      </Card>
      <Card
        style={{
          gap: 10,
          marginTop: 12,
          borderColor: t.danger,
          backgroundColor: t.dangerSurface,
        }}
      >
        <Txt
          size={16}
          weight="semibold"
          color={t.danger}
          accessibilityRole="header"
        >
          {translate("account.deletion")}
        </Txt>
        <Txt size={14}>{translate("account.deletion.detail")}</Txt>
        <Button
          title={translate("delete.title")}
          icon="trash-2"
          variant="danger"
          onPress={() => router.push("/account-delete")}
        />
      </Card>
    </>
  );
}
