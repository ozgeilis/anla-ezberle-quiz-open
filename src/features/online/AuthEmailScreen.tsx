import { useLanguage } from "../../localization/LanguageProvider";
import { presentAuthText } from "../../localization/auth-presentation";
import React, { useRef, useState } from "react";
import { TextInput, View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Button, Card, Page, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "./OnlineProvider";
import { Feedback, FeedbackDialog } from "../../components/ui/FeedbackDialog";
import { validEmail } from "./account";

export function AuthEmailScreen({
  mode,
}: {
  mode: "recovery" | "verification";
}) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const theme = useTheme(),
    auth = useOnlineAuth();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(
    typeof params.email === "string" ? params.email : "",
  );
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const lock = useRef(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const recovery = mode === "recovery";
  return (
    <Page
      title={t(recovery ? "auth.forgot" : "auth.verifyEmail")}
      subtitle={t("auth.accountSubtitle", { app: t("app.title") })}
    >
      <Card style={{ gap: 16 }}>
        <Txt>
          {t(
            recovery
              ? "auth.recovery.instructions"
              : "auth.verify.instructions",
          )}
        </Txt>
        <View style={{ gap: 6 }}>
          <Txt weight="bold">{t("auth.email")}</Txt>
          <TextInput
            accessibilityLabel={t("auth.email")}
            value={email}
            onChangeText={setEmail}
            editable={!busy}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            maxLength={254}
            style={{
              minHeight: 52,
              padding: 14,
              borderWidth: 1,
              borderRadius: 14,
              borderColor: theme.border,
              color: theme.text,
              backgroundColor: theme.background,
              fontSize: 16,
            }}
          />
        </View>
        {!feedback && !!message && (
          <Txt accessibilityLiveRegion="polite">
            {presentAuthText(language, message)}
          </Txt>
        )}
        <Button
          title={t(
            busy
              ? "auth.sending"
              : recovery
                ? "auth.reset.send"
                : "auth.verify.resend",
          )}
          disabled={busy || !validEmail(email)}
          onPress={() => {
            if (lock.current) return;
            lock.current = true;
            setBusy(true);
            setMessage("");
            (recovery
              ? auth.resetPassword(email)
              : auth.resendVerification(email)
            )
              .then(() => {
                const text = recovery
                  ? "Bu adresle uygun bir hesap varsa şifre sıfırlama bağlantısı gönderildi. E-postanı kontrol et. Yeniden istemek için en az 60 saniye bekle."
                  : "Bu adresle doğrulama bekleyen bir hesap varsa yeni bağlantı gönderildi. E-postanı kontrol et. Yeniden istemek için en az 60 saniye bekle.";
                setMessage(text);
                setFeedback({
                  tone: "information",
                  title: recovery
                    ? "Şifre Sıfırlama İsteği Alındı"
                    : "Doğrulama Bağlantısı İstendi",
                  message: text,
                });
              })
              .catch((e) => {
                const text =
                  e instanceof Error
                    ? e.message
                    : "E-posta gönderilemedi. Yeniden dene.";
                setMessage(text);
                setFeedback({
                  tone: "error",
                  title: "E-posta Gönderilemedi",
                  message: text,
                });
              })
              .finally(() => {
                lock.current = false;
                setBusy(false);
              });
          }}
        />
        <Txt size={12} color={theme.muted}>
          {t("auth.link.singleUse")}
        </Txt>
        <Button
          title={t("auth.back")}
          variant="outline"
          onPress={() => router.replace("/online")}
        />
      </Card>
      <FeedbackDialog
        feedback={
          feedback && {
            ...feedback,
            title: presentAuthText(language, feedback.title),
            message: presentAuthText(language, feedback.message),
          }
        }
        onClose={() => setFeedback(null)}
      />
    </Page>
  );
}
