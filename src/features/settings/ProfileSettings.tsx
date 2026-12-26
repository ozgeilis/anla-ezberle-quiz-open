import { presentPreferenceText } from "../../localization/preference-presentation";
import { useLanguage } from "../../localization/LanguageProvider";
import React, { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import {
  type Feedback,
  FeedbackDialog,
} from "../../components/ui/FeedbackDialog";
import { useGame } from "../../storage/GameProvider";
import { needsBodyGlyphs } from "../../theme/font-family";
import { isRightToLeft } from "../../localization/language";
import { nameFont, useTheme } from "../../theme/tokens";
import { useOnlineAuth } from "../online/OnlineProvider";
import { usePlayerIdentity } from "../online/SocialIdentityProvider";
import { displayNameError } from "../online/identity";
import { SocialProfile } from "../online/SocialProfile";
import { PersonalizationDialog } from "../profile/Personalization";
import { PanelInput, ProfilePanel } from "./ProfilePanel";
import { SettingsFrame } from "./SettingsLayout";

export function ProfileSettings() {
  const { t: tr, language } = useLanguage();
  const { data, updateProfile } = useGame(),
    auth = useOnlineAuth(),
    identity = usePlayerIdentity(),
    t = useTheme();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const [avatar, setAvatar] = useState(edit === "avatar"),
    [nameInput, setName] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState<Feedback | null>(null);
  const name = nameInput ?? identity.displayName;
  const validation = auth.session
    ? displayNameError(name)
    : !name.trim() || /[\u0000-\u001f]/.test(name)
      ? tr("profile.invalid")
      : null;
  const lettering =
    isRightToLeft(language) || needsBodyGlyphs(identity.displayName)
      ? {}
      : { fontFamily: nameFont };
  return (
    <SettingsFrame title={tr("profile.details")}>
      <View style={{ alignItems: "center", gap: 12 }}>
        <Tap
          label={tr("profile.avatar.change")}
          onPress={() => setAvatar(true)}
          style={{ alignItems: "center", gap: 12 }}
        >
          <View
            style={{
              borderRadius: 70,
              padding: 5,
              backgroundColor: "#FFD23F",
              boxShadow: "0px 6px 16px rgba(20,10,80,0.22)",
            }}
          >
            <Avatar variant={data.profile.avatar} size={108} />
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: -28,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 999,
              borderWidth: 3,
              borderColor: t.background,
              backgroundColor: "#6A45E8",
            }}
          >
            <Icon name="edit-2" size={15} color="#FFFFFF" />
            <Txt size={14} weight="heavy" color="#FFFFFF">
              {tr("profile.avatar.change")}
            </Txt>
          </View>
        </Tap>
        <Txt
          size={34}
          face="display"
          weight="bold"
          style={{
            ...lettering,
            textAlign: "center",
            lineHeight: 44,
            alignSelf: "stretch",
          }}
        >
          {identity.displayName}
        </Txt>
        <Txt size={16} weight="semibold" color={t.muted}>
          {identity.self?.profile.username
            ? `@${identity.self.profile.username}`
            : tr("profile.guest")}
        </Txt>
      </View>
      <ProfilePanel tone="teal" icon="user" title={tr("profile.name")}>
        <PanelInput
          tone="teal"
          accessibilityLabel={
            auth.session ? tr("profile.displayName") : tr("profile.localName")
          }
          maxLength={24}
          value={name}
          onChangeText={setName}
        />
        {!!validation && (
          <Txt size={14} weight="semibold" color={t.text}>
            {presentPreferenceText(language, validation)}
          </Txt>
        )}
        <Button
          icon="check"
          title={
            busy
              ? tr("common.saving")
              : auth.session
                ? tr("profile.name.save")
                : tr("profile.localName.save")
          }
          disabled={busy || !!validation || (!!auth.session && !identity.self)}
          onPress={() => {
            setBusy(true);
            void (async () => {
              try {
                if (auth.session) await identity.saveName(name);
                else if (!(await updateProfile({ name: name.trim() })))
                  throw Error();
                setFeedback({
                  tone: "success",
                  title: auth.session
                    ? tr("profile.name.saved")
                    : tr("profile.localName.saved"),
                  message: tr("profile.name.updated"),
                });
              } catch {
                setFeedback({
                  tone: "error",
                  title: tr("profile.name.failed"),
                  message: tr("profile.previous"),
                });
              } finally {
                setBusy(false);
              }
            })();
          }}
        />
        {auth.session &&
          identity.self?.profile.avatar !== data.profile.avatar && (
            <Button
              title={tr("profile.avatar.sync")}
              variant="violet"
              disabled={busy}
              onPress={() => {
                setBusy(true);
                void identity
                  .syncAvatar()
                  .catch(() =>
                    setFeedback({
                      tone: "error",
                      title: tr("profile.avatar.syncFailed"),
                      message: tr("profile.avatar.preserved"),
                    }),
                  )
                  .finally(() => setBusy(false));
              }}
            />
          )}
      </ProfilePanel>
      {auth.session && <SocialProfile />}
      {avatar && (
        <PersonalizationDialog kind="avatar" onClose={() => setAvatar(false)} />
      )}
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </SettingsFrame>
  );
}
