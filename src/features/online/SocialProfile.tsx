import { useLanguage } from "../../localization/LanguageProvider";
import { presentSocialText } from "../../localization/social-presentation";
import { useInbox } from "./InboxProvider";
import React, { useEffect, useRef, useState } from "react";
import { Switch, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { usePlayerIdentity } from "./SocialIdentityProvider";
import { FeedbackDialog, Feedback } from "../../components/ui/FeedbackDialog";
import { onlineConfigured, onlineMessage, onlineRequest } from "./client";
import { useOnlineAuth } from "./OnlineProvider";
import { usernameError } from "./usernames";
import {
  PanelInput,
  ProfilePanel,
  ShortcutTile,
} from "../settings/ProfilePanel";

export function SocialProfile() {
  const { session } = useOnlineAuth();
  return <AccountProfile key={session?.user.id ?? "guest"} />;
}
function AccountProfile() {
  const { language, t: tr } = useLanguage();
  const router = useRouter();
  const theme = useTheme();
  const inbox = useInbox();
  const { session } = useOnlineAuth();
  const identity = usePlayerIdentity();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const actor = session?.user.is_anonymous ? undefined : session?.user.id;
  const self = identity.self;
  const [usernameInput, setUsername] = useState<string | null>(null);
  const username = usernameInput ?? self?.profile.username ?? "";
  const [discoverableInput, setDiscoverable] = useState<boolean | null>(null);
  const discoverable = discoverableInput ?? self?.profile.discoverable ?? true;
  const [checkedUsername, setCheckedUsername] = useState("");
  const [availabilityState, setAvailability] = useState<
    "idle" | "checking" | "available" | "taken" | "error"
  >("idle");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    if (!actor || !self || usernameError(username)) {
      return;
    }
    let alive = true;
    const timer = setTimeout(() => {
      setCheckedUsername(username);
      setAvailability("checking");
      onlineRequest<{ available: boolean }>(
        "username_check",
        { username },
        actor,
      )
        .then((value) => {
          if (alive) setAvailability(value.available ? "available" : "taken");
        })
        .catch(() => {
          if (alive) setAvailability("error");
        });
    }, 450);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [actor, username, self]);
  const availability = usernameError(username)
    ? "idle"
    : checkedUsername !== username
      ? "checking"
      : availabilityState;
  const save = async () => {
    if (!actor || lock.current || availability !== "available") return;
    lock.current = true;
    setBusy(true);
    setNotice("");
    try {
      await identity.save(username, discoverable);
      setFeedback({
        tone: "success",
        title: "Kullanıcı Adın Kaydedildi",
        message:
          "Benzersiz kullanıcı adın güncellendi. Görünen adın ve diğer profil bilgilerin korundu.",
      });
    } catch (e) {
      setFeedback({
        tone: "error",
        title: "Profil Kaydedilemedi",
        message:
          e instanceof Error && !("code" in e) ? e.message : onlineMessage(e),
      });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const validation = usernameError(username);
  return (
    <View style={{ gap: 20 }}>
      <ProfilePanel
        tone="blue"
        icon="at-sign"
        title={tr("socialProfile.title")}
        action={
          !!actor && (
            <Tap
              label={tr("socialProfile.refresh")}
              disabled={busy}
              onPress={() => {
                void identity
                  .refresh()
                  .catch((e) => setNotice(onlineMessage(e)));
              }}
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#2F62D9",
              }}
            >
              <Icon name="refresh-cw" size={19} color="#FFFFFF" />
            </Tap>
          )
        }
      >
        {!actor ? (
          <>
            <Txt color={theme.text}>{tr("socialProfile.signIn")}</Txt>
            <Button
              title={tr("socialProfile.online")}
              icon="log-in"
              onPress={() => router.push("/online")}
            />
            {!onlineConfigured && (
              <Txt size={12}>{tr("socialProfile.unconfigured")}</Txt>
            )}
          </>
        ) : (
          <>
            <PanelInput
              tone="blue"
              prefix="@"
              accessibilityLabel={tr("socialProfile.username")}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              value={username}
              onChangeText={(value) => {
                setUsername(value);
                setNotice("");
              }}
              placeholder={tr("socialProfile.placeholder")}
            />
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              {availability === "available" && (
                <Icon name="check-circle" color={theme.accent} size={20} />
              )}
              <Txt
                accessibilityLiveRegion="polite"
                size={14}
                weight="semibold"
                color={availability === "available" ? theme.accent : theme.text}
                style={{ flex: 1 }}
              >
                {presentSocialText(
                  language,
                  validation ??
                    {
                      idle: "",
                      checking: "Uygunluk kontrol ediliyor…",
                      available: "Kullanıcı adı uygun ✓",
                      taken: "Bu kullanıcı adı alınmış.",
                      error:
                        "Uygunluk kontrol edilemedi. Bağlantını kontrol et ve yeniden dene.",
                    }[availability],
                )}
              </Txt>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                padding: 14,
                borderRadius: 18,
                backgroundColor: theme.dark
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(255,255,255,0.75)",
              }}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Txt size={15} weight="bold">
                  {tr("socialProfile.discoverable")}
                </Txt>
                <Txt size={13} color={theme.muted}>
                  {tr("socialProfile.visible")}
                </Txt>
              </View>
              <Switch
                accessibilityLabel={tr("socialProfile.discoverable")}
                value={discoverable}
                onValueChange={setDiscoverable}
                trackColor={{ true: "#2F62D9", false: "#A9B3C9" }}
                thumbColor="#FFFFFF"
              />
            </View>
            <Button
              title={tr(busy ? "socialProfile.saving" : "socialProfile.save")}
              icon="check"
              variant="violet"
              disabled={
                !self || busy || availability !== "available" || !!validation
              }
              onPress={() => void save()}
            />
          </>
        )}
      </ProfilePanel>
      {!!actor && (
        <View style={{ flexDirection: "row", gap: 10 }}>
          <ShortcutTile
            tone="coral"
            icon="users"
            title={tr("socialProfile.tile.players")}
            label={tr("socialProfile.players")}
            onPress={() => router.push("/online/players")}
          />
          <ShortcutTile
            tone="gold"
            icon="bell"
            title={tr("socialProfile.tile.inbox")}
            label={tr("socialProfile.inbox")}
            onPress={() => router.push("/online/inbox")}
          />
          <ShortcutTile
            tone="violet"
            icon="slash"
            title={tr("socialProfile.tile.blocked")}
            label={tr("players.blocked")}
            onPress={() => router.push("/online/blocked")}
          />
        </View>
      )}
      {!!actor && !inbox.ready && (
        <Txt accessibilityLiveRegion="polite">
          {presentSocialText(
            language,
            inbox.error || "Çevrimiçi hesabın hazırlanıyor…",
          )}
        </Txt>
      )}
      {!!identity.error && (
        <Txt accessibilityRole="alert">
          {presentSocialText(language, identity.error)}
        </Txt>
      )}
      <FeedbackDialog
        feedback={
          feedback
            ? {
                ...feedback,
                title: presentSocialText(language, feedback.title),
                message: presentSocialText(language, feedback.message),
              }
            : null
        }
        onClose={() => setFeedback(null)}
      />
      {!!notice && (
        <Txt accessibilityLiveRegion="polite" size={13}>
          {presentSocialText(language, notice)}
        </Txt>
      )}
    </View>
  );
}
