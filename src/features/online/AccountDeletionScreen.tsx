import {
  deletionConfirmationWord,
  presentDeletionText,
} from "../../localization/deletion-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import { brand } from "../../branding/identity";
import {
  beginAppleDeletion,
  proveAppleDeletion,
  retryAppleDeletion,
  AppleDeletionFailure,
} from "./appleDeletion";
import React, { useEffect, useRef, useState } from "react";
import { Linking, TextInput } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { deletionCacheKeys } from "./deletionLocal";
import { useGame } from "../../storage/GameProvider";
import { useRouter } from "expo-router";
import { Button, Card, Dialog, Page, Tap, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "./OnlineProvider";
import { onlineClient } from "./client";
export function AccountDeletionScreen() {
  const auth = useOnlineAuth();
  const [confirmedActor, setConfirmedActor] = useState<string | null>(null);
  return (
    <AccountDeletionForm
      key={confirmedActor ?? auth.session?.user.id ?? "guest"}
      onServerDeleted={setConfirmedActor}
    />
  );
}
function AccountDeletionForm({
  onServerDeleted,
}: {
  onServerDeleted: (actor: string) => void;
}) {
  const { language, t: translate } = useLanguage();
  const confirmationWord = deletionConfirmationWord(language);
  const router = useRouter();
  const auth = useOnlineAuth(),
    theme = useTheme();
  const { updateProfile } = useGame();
  const [serverDeleted, setServerDeleted] = useState<string | null>(null);
  const finishLocal = async (actorId: string) => {
    const client = onlineClient();
    const current = await client?.auth.getSession();
    if (!client || current?.error)
      throw Error("Cihaz oturumu okunamadı. Yerel temizliği yeniden dene.");
    if (current?.data.session && current.data.session.user.id !== actorId)
      throw Error("Aktif hesap değişti; yeni hesabının verileri temizlenmedi.");
    const keys = deletionCacheKeys(await AsyncStorage.getAllKeys(), actorId);
    if (keys.length) await AsyncStorage.multiRemove(keys);
    if (!(await updateProfile({ name: "Oyuncu" })))
      throw Error(
        "Sunucu hesabın silindi; cihazındaki profil adı temizlenemedi. Yeniden dene.",
      );
    await auth.completeAccountDeletion(actorId);
    router.replace("/online");
  };
  const [stage, setStage] = useState<0 | 1 | 2>(0),
    [password, setPassword] = useState(""),
    [confirmation, setConfirmation] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null),
    [pendingAction, setPendingAction] = useState<
      "code" | "delete" | "cleanup" | null
    >(null),
    [message, setMessage] = useState("");
  const busy = pendingAction !== null;
  // A passwordless email identity does NOT prove that an app password exists.
  const hasGoogleIdentity =
    auth.session?.user.identities?.some((i) => i.provider === "google") ===
    true;
  const [usePassword, setUsePassword] = useState(false);
  const hasAppleIdentity =
    auth.session?.user.identities?.some((i) => i.provider === "apple") === true;
  const [appleRetry, setAppleRetry] = useState<string | null>(null);
  const useGoogleCode = !hasAppleIdentity && hasGoogleIdentity && !usePassword;
  const [challenge, setChallenge] = useState("");
  const actor = auth.session?.user.id,
    currentActor = useRef(actor),
    lock = useRef(false);
  useEffect(() => {
    let alive = true;
    currentActor.current = actor;
    const client = onlineClient();
    if (client)
      void Promise.resolve(client.rpc("online_service_capabilities"))
        .then(({ data, error }) => {
          if (!alive) return;
          setAvailable(!error && data?.accountDeletionEnabled === true);
          if (error)
            setMessage(
              "Servis durumuna ulaşılamadı. Yeniden açıp tekrar dene.",
            );
        })
        .catch(() => {
          if (alive) {
            setAvailable(false);
            setMessage("Servis durumuna ulaşılamadı.");
          }
        });
    else
      void Promise.resolve().then(() => {
        if (alive) setAvailable(false);
      });
    return () => {
      alive = false;
      currentActor.current = undefined;
    };
  }, [actor]);
  const erase = async () => {
    if (
      lock.current ||
      !actor ||
      !available ||
      confirmation !== confirmationWord ||
      (!hasAppleIdentity && !password)
    )
      return;
    const client = onlineClient();
    if (!client) return;
    const deletingActor = actor;
    lock.current = true;
    setPendingAction("delete");
    setMessage("");
    try {
      const { data: sessionData } = await client.auth.getSession();
      if (sessionData.session?.user.id !== deletingActor)
        throw Error("Oturum değişti. Yeniden giriş yap.");
      let data: { deleted?: boolean } | null = null;
      let error: unknown = null;
      if (hasAppleIdentity) {
        if (appleRetry) await retryAppleDeletion(deletingActor, appleRetry);
        else {
          const attempt = await beginAppleDeletion(deletingActor);
          setAppleRetry(attempt.challenge);
          await proveAppleDeletion(deletingActor, attempt);
        }
        data = { deleted: true };
      } else {
        const result = await client.functions.invoke("account-delete", {
          body: useGoogleCode
            ? { confirmation: "DELETE", googleCode: password, challenge }
            : { confirmation: "DELETE", password },
        });
        data = result.data;
        error = result.error;
      }
      if (error || data?.deleted !== true)
        throw Error(
          useGoogleCode
            ? "Silme tamamlandığı doğrulanamadı. Yeni bir kod isteyip tekrar dene. Giriş yapamıyorsan destek adresine ulaş."
            : "Silme tamamlandığı doğrulanamadı. Şifreni ve bağlantını kontrol et. Dosya temizliği başlamış olabilir; giriş yapamıyorsan destek adresine ulaş. Sunucu onayı olmadan tamamlandı denmez.",
        );
      if (currentActor.current !== deletingActor) return;
      setPassword("");
      setConfirmation("");
      setStage(0);
      onServerDeleted(deletingActor);
      setServerDeleted(deletingActor);
      await finishLocal(deletingActor);
    } catch (e) {
      if (e instanceof AppleDeletionFailure && !e.retryable)
        setAppleRetry(null);
      if (currentActor.current === deletingActor)
        setMessage(e instanceof Error ? e.message : "Silme doğrulanamadı.");
    } finally {
      setPassword("");
      if (useGoogleCode) setChallenge("");
      lock.current = false;
      setPendingAction(null);
    }
  };
  return (
    <Page
      title={translate("delete.title")}
      subtitle={`${translate("app.title")} · ${brand.developer}`}
    >
      <Card style={{ gap: 14 }}>
        <Txt size={20} weight="heavy">
          {translate("delete.control")}
        </Txt>
        <Txt>{translate("delete.effects")}</Txt>
        <Txt>{translate("delete.others")}</Txt>
        <Txt>{translate("delete.local")}</Txt>
        {available === null ? (
          <Txt>{translate("delete.checking")}</Txt>
        ) : !available ? (
          <Txt accessibilityRole="alert">{translate("delete.disabled")}</Txt>
        ) : null}
        {serverDeleted ? (
          <>
            <Txt accessibilityRole="alert">
              {translate("delete.serverDone")}
            </Txt>
            <Button
              title={translate("delete.cleanup.retry")}
              disabled={busy}
              onPress={() => {
                setPendingAction("cleanup");
                void finishLocal(serverDeleted)
                  .catch((e) =>
                    setMessage(
                      e instanceof Error
                        ? e.message
                        : "Yerel temizlik tamamlanamadı.",
                    ),
                  )
                  .finally(() => setPendingAction(null));
              }}
            />
          </>
        ) : !actor ? (
          <Button
            title={translate("delete.signIn")}
            onPress={() =>
              router.push({
                pathname: "/online",
                params: { returnTo: "account-delete" },
              })
            }
          />
        ) : (
          <Button
            title={translate("delete.steps")}
            icon="trash-2"
            disabled={!available || busy}
            onPress={() => {
              setPassword("");
              setConfirmation("");
              setMessage("");
              setStage(1);
            }}
          />
        )}
        <Txt size={12}>
          {hasAppleIdentity
            ? translate("delete.appleHelp")
            : translate("delete.emailHelp")}
        </Txt>
        <Button
          title={translate("delete.support")}
          variant="outline"
          onPress={() =>
            void Linking.openURL(
              `mailto:kovynelstudio@gmail.com?subject=${encodeURIComponent(translate("delete.mailSubject", { app: translate("app.title") }))}`,
            ).catch(() =>
              setMessage(
                "E-posta uygulaması açılamadı. kovynelstudio@gmail.com adresine yazabilirsin; parola veya kod gönderme.",
              ),
            )
          }
        />
        <Button
          title={translate("delete.privacy")}
          variant="outline"
          onPress={() => router.push("/privacy")}
        />
        {!!message && (
          <Txt accessibilityRole="alert">
            {presentDeletionText(language, message)}
          </Txt>
        )}
      </Card>
      <Dialog
        scrollable
        visible={stage === 1}
        title={translate("delete.permanent")}
        onClose={() => !busy && setStage(0)}
      >
        <Txt>{translate("delete.warning")}</Txt>
        <Button
          title={translate("common.cancel")}
          variant="outline"
          onPress={() => setStage(0)}
        />
        <Button title={translate("delete.next")} onPress={() => setStage(2)} />
      </Dialog>
      <Dialog
        scrollable
        visible={stage === 2}
        title={translate("delete.final")}
        onClose={() => {
          if (!busy) {
            setStage(0);
            setPassword("");
            setConfirmation("");
          }
        }}
      >
        <Txt>
          {hasAppleIdentity
            ? translate("delete.appleInstruction", { word: confirmationWord })
            : useGoogleCode
              ? translate("delete.googleInstruction", {
                  word: confirmationWord,
                })
              : translate("delete.passwordInstruction", {
                  word: confirmationWord,
                })}
        </Txt>
        {!hasAppleIdentity && hasGoogleIdentity && (
          <Tap
            label={
              useGoogleCode
                ? translate("delete.usePassword")
                : translate("delete.useCode")
            }
            disabled={busy}
            onPress={() => {
              setUsePassword(!usePassword);
              setPassword("");
              setChallenge("");
              setMessage("");
            }}
            style={{ justifyContent: "center" }}
          >
            <Txt size={14} color={theme.accent}>
              {useGoogleCode
                ? translate("delete.usePassword")
                : translate("delete.useCode")}
            </Txt>
          </Tap>
        )}
        {useGoogleCode && (
          <Button
            title={
              pendingAction === "code"
                ? translate("delete.code.sending")
                : translate("delete.code.send")
            }
            disabled={busy}
            onPress={() => {
              if (lock.current || !actor) return;
              lock.current = true;
              setPendingAction("code");
              setMessage("");
              const requestedActor = actor;
              void onlineClient()!
                .functions.invoke("account-delete", {
                  body: { operation: "google-code" },
                })
                .then(({ data, error }) => {
                  if (currentActor.current !== requestedActor) return;
                  if (error || typeof data?.challenge !== "string")
                    throw Error(
                      "Kod gönderilemedi. Google hesap silme henüz açılmamış olabilir; biraz sonra yeniden dene.",
                    );
                  setChallenge(data.challenge);
                  setPassword("");
                  setMessage(translate("delete.code.sent"));
                })
                .catch((e) => {
                  if (currentActor.current === requestedActor)
                    setMessage(
                      e instanceof Error ? e.message : "Kod gönderilemedi.",
                    );
                })
                .finally(() => {
                  lock.current = false;
                  setPendingAction(null);
                });
            }}
          />
        )}
        {!hasAppleIdentity && (
          <TextInput
            accessibilityLabel={
              useGoogleCode
                ? translate("delete.code.label")
                : translate("delete.password.label")
            }
            secureTextEntry={!useGoogleCode}
            keyboardType={useGoogleCode ? "number-pad" : "default"}
            autoComplete={useGoogleCode ? "one-time-code" : "current-password"}
            value={password}
            onChangeText={setPassword}
            editable={!busy}
            maxLength={useGoogleCode ? 8 : 256}
            style={{
              minHeight: 48,
              borderWidth: 1,
              borderColor: theme.border,
              color: theme.text,
              padding: 12,
              borderRadius: 12,
            }}
          />
        )}
        <TextInput
          accessibilityLabel={translate("delete.confirmation.label", {
            word: confirmationWord,
          })}
          autoCapitalize="characters"
          value={confirmation}
          onChangeText={setConfirmation}
          editable={!busy}
          maxLength={confirmationWord.length}
          style={{
            minHeight: 48,
            borderWidth: 1,
            borderColor: theme.border,
            color: theme.text,
            padding: 12,
            borderRadius: 12,
          }}
        />
        <Button
          title={translate("common.cancel")}
          variant="outline"
          disabled={busy}
          onPress={() => {
            setPassword("");
            setConfirmation("");
            setStage(0);
          }}
        />
        <Button
          title={
            pendingAction === "delete"
              ? translate("delete.waiting")
              : hasAppleIdentity && appleRetry
                ? translate("delete.retry")
                : translate("delete.button")
          }
          disabled={
            busy ||
            confirmation !== confirmationWord ||
            (!hasAppleIdentity && !password) ||
            (useGoogleCode && (!challenge || !/^\d{8}$/.test(password)))
          }
          onPress={() => void erase()}
        />
        {!!message && (
          <Txt accessibilityRole="alert">
            {presentDeletionText(language, message)}
          </Txt>
        )}
      </Dialog>
    </Page>
  );
}
