import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { Avatar } from "../../components/game/Artwork";
import { Icon, Tap, TextAction, Txt } from "../../components/ui";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import { rememberPlayer } from "../online/seen-players";
import { useProfileFriends } from "./useProfileFriends";
export function FriendsPreview() {
  const { t: tr } = useLanguage();
  const router = useRouter();
  const { friends, loading, error, signedIn } = useProfileFriends(),
    t = useTheme();
  const tile = homeTile("blue", t.dark);
  const open = () => router.push("/online/players");
  return (
    <View
      style={{
        padding: 16,
        gap: 12,
        borderRadius: 26,
        borderWidth: 2,
        borderColor: tile.edge,
        backgroundColor: tile.fill,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <Txt
          size={21}
          face="display"
          weight="bold"
          color={tile.ink}
          accessibilityRole="header"
          style={{ flexGrow: 1 }}
        >
          {tr("profile.friends")}
        </Txt>
        <TextAction title={tr("profile.viewAll")} onPress={open} />
      </View>
      {loading && (
        <Txt size={13} color={tile.ink}>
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
              label={tr("players.open", { name: f.player!.name })}
              onPress={() => {
                rememberPlayer(f.player!);
                router.push({
                  pathname: "/online/player/[id]",
                  params: { id: f.player!.id },
                });
              }}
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
        <Txt size={13} color={tile.ink}>
          {signedIn
            ? tr("profile.friends.first")
            : tr("profile.friends.signIn")}
        </Txt>
      )}
      <Tap
        label={tr("profile.friends.addLabel")}
        onPress={open}
        style={{
          minHeight: 48,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          borderRadius: 24,
          backgroundColor: "#2F62D9",
        }}
      >
        <Icon name="user-plus" color="#FFFFFF" size={20} />
        <Txt size={15} weight="bold" color="#FFFFFF">
          {tr("profile.friends.add")}
        </Txt>
      </Tap>
    </View>
  );
}
