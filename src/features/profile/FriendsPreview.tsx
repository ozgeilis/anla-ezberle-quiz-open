import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Card, Icon, Tap, TextAction, Txt } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useProfileFriends } from "./useProfileFriends";
export function FriendsPreview() {
  const { t: tr } = useLanguage();
  const router = useRouter();
  const { friends, loading, error, signedIn } = useProfileFriends(),
    t = useTheme();
  const open = () => router.push("/online/players");
  return (
    <Card style={{ padding: 14, gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <Txt
          size={18}
          weight="semibold"
          accessibilityRole="header"
          style={{ flexGrow: 1 }}
        >
          {tr("profile.friends")}
        </Txt>
        <TextAction title={tr("profile.viewAll")} onPress={open} />
      </View>
      {loading && (
        <Txt size={13} color={t.muted}>
          {tr("profile.friends.loading")}
        </Txt>
      )}
      {!!error && (
        <Txt size={13} color={t.danger} accessibilityRole="alert">
          {tr("profile.friends.failed")}
        </Txt>
      )}
      {!!friends.length && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12 }}
        >
          {friends.slice(0, 5).map((f) => (
            <Tap
              key={f.id}
              label={tr("profile.friends.open", { name: f.player!.name })}
              onPress={open}
              style={{ width: 64, alignItems: "center", gap: 6 }}
            >
              <Avatar variant={f.player!.avatar} size={48} />
              <Txt
                size={12}
                numberOfLines={1}
                style={{ textAlign: "center", alignSelf: "stretch" }}
              >
                {f.player!.name}
              </Txt>
            </Tap>
          ))}
        </ScrollView>
      )}
      {!loading && !error && !friends.length && (
        <Txt size={13} color={t.muted}>
          {signedIn
            ? tr("profile.friends.first")
            : tr("profile.friends.signIn")}
        </Txt>
      )}
      <Tap
        label={tr("profile.friends.addLabel")}
        onPress={open}
        style={{
          minHeight: 44,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Icon name="user-plus" color={t.accent} size={20} />
        <Txt size={13} weight="semibold" color={t.accent}>
          {tr("profile.friends.add")}
        </Txt>
      </Tap>
    </Card>
  );
}
