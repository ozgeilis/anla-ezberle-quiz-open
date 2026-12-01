import { useLanguage } from "../../../localization/LanguageProvider";
import { presentShellText } from "../../../localization/shell-presentation";
import React, { useEffect, useState } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Button, Page, Txt } from "../../../components/ui";
import { NotificationDetail } from "../../../features/online/NotificationDetail";
import { useOnlineAuth } from "../../../features/online/OnlineProvider";
import type { PlayerNotification } from "../../../features/online/types";
import { pushRequest } from "../../../features/notifications/api";
export default function PushNotificationRoute() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    { session } = useOnlineAuth();
  return (
    <OwnedNotification key={`${session?.user.id ?? "guest"}:${id}`} id={id} />
  );
}
function OwnedNotification({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const { session } = useOnlineAuth();
  const actor = session?.user.id;
  const [notification, setNotification] = useState<PlayerNotification | null>(
      null,
    ),
    [error, setError] = useState(""),
    [attempt, setAttempt] = useState(0);
  const validId =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);
  useEffect(() => {
    let alive = true;
    if (!actor || !validId) return;
    void pushRequest<PlayerNotification | null>(actor, "notification", {
      notificationId: id,
    })
      .then((value) => {
        if (!alive) return;
        if (value) setNotification(value);
        else setError("Bildirim bulunamadı veya bu hesaba ait değil.");
      })
      .catch(() => {
        if (alive)
          setError("Bildirim alınamadı. Bağlantını kontrol edip yeniden dene.");
      });
    return () => {
      alive = false;
    };
  }, [actor, id, validId, attempt]);
  const close = () =>
    router.canGoBack() ? router.back() : router.replace("/online/inbox");
  if (actor && notification)
    return (
      <NotificationDetail
        selection={{ kind: "notification", notification }}
        onClose={close}
      />
    );
  return (
    <Page title={t("inbox.title")} onBack={close}>
      {!actor ? (
        <>
          <Txt>{t("shell.inbox.signIn")}</Txt>
          <Button
            title={t("ranking.gate.signInButton")}
            onPress={() => router.push("/online")}
          />
        </>
      ) : notification ? (
        <NotificationDetail
          selection={{ kind: "notification", notification }}
          onClose={close}
        />
      ) : (
        <>
          <Txt accessibilityRole={error ? "alert" : undefined}>
            {!validId
              ? t("shell.inbox.invalid")
              : error
                ? presentShellText(language, error)
                : t("shell.inbox.loading")}
          </Txt>
          <Button
            title={t("ranking.retry")}
            onPress={() => {
              setError("");
              setAttempt((n) => n + 1);
            }}
          />
        </>
      )}
    </Page>
  );
}
