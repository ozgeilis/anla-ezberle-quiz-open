import React, { useEffect, useRef, useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { bareInput } from "../../components/ui/styles";
import {
  type Feedback,
  FeedbackDialog,
} from "../../components/ui/FeedbackDialog";
import { useLanguage } from "../../localization/LanguageProvider";
import { presentPreferenceText } from "../../localization/preference-presentation";
import { presentSocialText } from "../../localization/social-presentation";
import { useGame } from "../../storage/GameProvider";
import { fonts, useTheme } from "../../theme/tokens";
import { onlineMessage } from "../online/client";
import { displayNameError } from "../online/identity";
import { useInbox } from "../online/InboxProvider";
import { useOnlineAuth } from "../online/OnlineProvider";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { useUsernameCheck } from "../online/useUsernameCheck";
import { usernameError } from "../online/usernames";
import { AvatarDialog } from "../profile/AvatarDialog";
import {
  SettingRow,
  SettingsFrame,
  SettingsGroup,
  SwitchRow,
} from "./SettingsLayout";

/** Label above, the text itself large below, on the shared white surface. */
function Field({
  label,
  prefix,
  status,
  ...props
}: TextInputProps & {
  label: string;
  prefix?: string;
  status?: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 }}>
      <Txt size={13} weight="semibold" color={t.muted}>
        {label}
      </Txt>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          // "@name" reads left to right in every language.
          ...(prefix ? { direction: "ltr" as const } : {}),
        }}
      >
        {prefix && (
          <Txt size={18} weight="semibold" color={t.muted}>
            {prefix}
          </Txt>
        )}
        <TextInput
          placeholderTextColor={t.muted}
          {...props}
          style={{
            ...bareInput,
            flex: 1,
            minWidth: 0,
            minHeight: 44,
            paddingStart: prefix ? 2 : 0,
            fontFamily: fonts.medium,
            fontSize: 18,
            color: t.text,
          }}
        />
        {status}
      </View>
    </View>
  );
}

export function ProfileSettings() {
  const { t: tr, language } = useLanguage();
  const router = useRouter();
  const { data, updateProfile } = useGame(),
    auth = useOnlineAuth(),
    identity = usePlayerIdentity(),
    inbox = useInbox(),
    t = useTheme();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const self = identity.self?.profile;
  const actor = auth.session?.user.is_anonymous
    ? undefined
    : auth.session?.user.id;
  const [choosing, setChoosing] = useState(edit === "avatar"),
    [nameInput, setName] = useState<string | null>(null),
    [usernameInput, setUsername] = useState<string | null>(null),
    [visibleInput, setVisible] = useState<boolean | null>(null),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState<Feedback | null>(null);
  const lock = useRef(false);

  const name = nameInput ?? identity.displayName;
  const username = usernameInput ?? self?.username ?? "";
  const visible = visibleInput ?? self?.discoverable ?? true;
  const nameChanged = nameInput !== null && name !== identity.displayName;
  const handleChanged = !!self && username !== (self.username ?? "");
  const visibleChanged = !!self && visible !== self.discoverable;
  const nameProblem = actor
    ? displayNameError(name)
    : !name.trim() || /[\u0000-\u001f]/.test(name)
      ? tr("profile.invalid")
      : null;
  const handleProblem =
    handleChanged || visibleChanged ? usernameError(username) : null;
  const availability = useUsernameCheck(
    actor,
    username,
    handleChanged && !handleProblem,
  );
  const ready =
    !busy &&
    (nameChanged || handleChanged || visibleChanged) &&
    !(nameChanged && nameProblem) &&
    !handleProblem &&
    (!handleChanged || availability === "available") &&
    (!actor || !!self);

  // An avatar picked here belongs to the account too, without a second button.
  const [picks, setPicks] = useState(0);
  const synced = useRef(0);
  const { syncAvatar } = identity;
  const outdated = !!actor && !!self && self.avatar !== data.profile.avatar;
  useEffect(() => {
    if (picks === synced.current || !outdated) return;
    synced.current = picks;
    void syncAvatar().catch(() =>
      setFeedback({
        tone: "error",
        title: tr("profile.avatar.syncFailed"),
        message: tr("profile.avatar.preserved"),
      }),
    );
  }, [picks, outdated, syncAvatar, tr]);

  const save = async () => {
    if (lock.current || !ready) return;
    lock.current = true;
    setBusy(true);
    let step: "handle" | "name" = "handle";
    try {
      if (handleChanged || visibleChanged) {
        await identity.save(username, visible);
        setUsername(null);
        setVisible(null);
      }
      step = "name";
      if (nameChanged) {
        if (actor) await identity.saveName(name);
        else if (!(await updateProfile({ name: name.trim() }))) throw Error();
        setName(null);
      }
      setFeedback({
        tone: "success",
        title: tr("profile.saved"),
        message: tr("profile.name.updated"),
      });
    } catch (e) {
      setFeedback(
        step === "handle"
          ? {
              tone: "error",
              title: tr("socialProfile.failed"),
              message: presentSocialText(
                language,
                e instanceof Error && !("code" in e)
                  ? e.message
                  : onlineMessage(e),
              ),
            }
          : {
              tone: "error",
              title: tr("profile.name.failed"),
              message: tr("profile.previous"),
            },
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const handleNote = handleProblem
    ? presentSocialText(language, handleProblem)
    : handleChanged
      ? {
          idle: "",
          checking: tr("socialProfile.checking"),
          available: tr("socialProfile.available"),
          taken: tr("socialProfile.taken"),
          error: tr("socialProfile.checkFailed"),
        }[availability]
      : "";
  const bad = !!handleProblem || ["taken", "error"].includes(availability);
  return (
    <>
      <SettingsFrame
        title={tr("profile.details")}
        footer={
          <Button
            title={busy ? tr("common.saving") : tr("common.save")}
            disabled={!ready}
            onPress={() => void save()}
          />
        }
      >
        <View style={{ alignItems: "center", paddingTop: 4 }}>
          <Tap
            label={tr("profile.avatar.change")}
            onPress={() => setChoosing(true)}
            style={{ alignItems: "center", gap: 10 }}
          >
            <View>
              <View
                style={{
                  borderRadius: 70,
                  padding: 4,
                  backgroundColor: t.card,
                  boxShadow: "0px 8px 22px rgba(17,28,54,0.16)",
                }}
              >
                <Avatar variant={data.profile.avatar} size={112} />
              </View>
              <View
                style={{
                  position: "absolute",
                  end: 0,
                  bottom: 2,
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 3,
                  borderColor: t.card,
                  backgroundColor: "#6A45E8",
                }}
              >
                <Icon name="edit-2" size={16} color="#FFFFFF" />
              </View>
            </View>
            <Txt size={15} weight="semibold" color={t.accent}>
              {tr("profile.avatar.change")}
            </Txt>
          </Tap>
        </View>
        <View style={{ gap: 8 }}>
          <SettingsGroup inset={16}>
            <Field
              label={tr(actor ? "profile.displayName" : "profile.localName")}
              accessibilityLabel={tr(
                actor ? "profile.displayName" : "profile.localName",
              )}
              maxLength={24}
              value={name}
              onChangeText={setName}
            />
            {!!actor && (
              <Field
                label={tr("socialProfile.field")}
                accessibilityLabel={tr("socialProfile.username")}
                prefix="@"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={20}
                editable={!!self}
                value={username}
                onChangeText={(value) => setUsername(value)}
                placeholder={tr("socialProfile.placeholder")}
                status={
                  handleChanged &&
                  availability === "available" && (
                    <Icon name="check-circle" size={20} color={t.success} />
                  )
                }
              />
            )}
          </SettingsGroup>
          {nameChanged && !!nameProblem && (
            <Txt
              size={14}
              weight="semibold"
              color={t.danger}
              style={{ paddingHorizontal: 16 }}
            >
              {presentPreferenceText(language, nameProblem)}
            </Txt>
          )}
          {!!handleNote && (
            <Txt
              accessibilityLiveRegion="polite"
              size={14}
              weight="semibold"
              color={
                bad
                  ? t.danger
                  : availability === "available"
                    ? t.success
                    : t.muted
              }
              style={{ paddingHorizontal: 16 }}
            >
              {handleNote}
            </Txt>
          )}
        </View>
        {actor ? (
          <>
            <SettingsGroup>
              <SwitchRow
                icon="search"
                color="blue"
                title={tr("socialProfile.discoverable")}
                value={visible}
                disabled={!self || busy}
                onChange={setVisible}
              />
            </SettingsGroup>
            <SettingsGroup>
              <SettingRow
                icon="users"
                color="violet"
                title={tr("socialProfile.tile.players")}
                accessibilityLabel={tr("socialProfile.players")}
                onPress={() => router.push("/online/players")}
              />
              <SettingRow
                icon="bell"
                color="coral"
                title={tr("socialProfile.tile.inbox")}
                accessibilityLabel={tr("socialProfile.inbox")}
                value={inbox.unreadCount ? `${inbox.unreadCount}` : undefined}
                onPress={() => router.push("/online/inbox")}
              />
              <SettingRow
                icon="slash"
                color="slate"
                title={tr("socialProfile.tile.blocked")}
                accessibilityLabel={tr("players.blocked")}
                onPress={() => router.push("/online/blocked")}
              />
            </SettingsGroup>
          </>
        ) : (
          <SettingsGroup>
            <SettingRow
              icon="log-in"
              color="blue"
              title={tr("account.connect")}
              onPress={() => router.push("/online")}
            />
          </SettingsGroup>
        )}
        {!!actor && !inbox.ready && (
          <Txt accessibilityLiveRegion="polite" size={14} color={t.muted}>
            {inbox.error
              ? presentSocialText(language, inbox.error)
              : tr("socialProfile.preparing")}
          </Txt>
        )}
        {!!identity.error && (
          <Txt accessibilityRole="alert" size={14} color={t.danger}>
            {presentSocialText(language, identity.error)}
          </Txt>
        )}
      </SettingsFrame>
      {choosing && (
        <AvatarDialog
          onPicked={() => setPicks((n) => n + 1)}
          onClose={() => setChoosing(false)}
        />
      )}
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </>
  );
}
