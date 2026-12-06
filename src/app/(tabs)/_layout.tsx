import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { Text, View } from "react-native";
import { Tabs } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { tr } from "../../localization/tr";
import { Icon, Tap } from "../../components/ui";
import {
  colors as c,
  fonts,
  homePalette,
  shadows,
  useTheme,
} from "../../theme/tokens";

function PremiumTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const { t } = useLanguage();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={t("nav.main")}
      style={{
        flexDirection: "row",
        backgroundColor: homePalette(theme.dark).nav,
        borderTopWidth: 1,
        borderColor: theme.border,
        // AppShell's SafeAreaView already reserves the device's bottom inset.
        // Only this 48dp touch row and its 8dp padding belong to the tab bar.
        height: 65,
        paddingVertical: 8,
        paddingHorizontal: 8,
        boxShadow: shadows.dock,
      }}
    >
      {tr.tabs.map((tab, index) => {
        const label = t(
          (
            [
              "nav.home",
              "nav.categories",
              "nav.ranking",
              "nav.badges",
              "nav.profile",
            ] as const
          )[index]!,
        );
        const name = tab.href === "/" ? "index" : tab.href.slice(1);
        const route = state.routes.find((r) => r.name === name);
        if (!route) return null;
        const active = state.routes[state.index]?.key === route.key;
        return (
          <View key={route.key} style={{ flex: 1, minWidth: 0 }}>
            <Tap
              role="tab"
              label={label}
              selected={active}
              sound={false}
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!active && !event.defaultPrevented)
                  navigateToTab(route.key);
              }}
              style={{
                alignItems: "center",
                justifyContent: "center",
                height: 48,
                gap: 2,
                borderRadius: 15,
                paddingHorizontal: 1,
                backgroundColor: active ? theme.mintSurface : "transparent",
              }}
            >
              <Icon
                name={tab.icon}
                size={20}
                color={active ? theme.accent : theme.muted}
              />
              <Text
                maxFontSizeMultiplier={1.15}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.9}
                style={{
                  fontFamily: fonts[active ? "semibold" : "medium"],
                  fontSize: 11,
                  lineHeight: 14,
                  textAlign: "center",
                  color: active ? theme.accent : theme.muted,
                }}
              >
                {label}
              </Text>
              {active && (
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    bottom: 0,
                    width: 18,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: c.gold,
                  }}
                />
              )}
            </Tap>
          </View>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  const theme = useTheme();
  // Lazy first mount; thereafter retain each screen/scroll/selection instead of
  // replacing the route on every tap. No audio, storage, or network awaits here.
  return (
    <Tabs
      tabBar={(props) => <PremiumTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        lazy: true,
        animation: "none",
        freezeOnBlur: true,
        sceneStyle: { backgroundColor: theme.background },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="ranking" />
      <Tabs.Screen name="achievements" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
