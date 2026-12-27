import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { Avatar } from "../../components/game/Artwork";
import { Tap, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { useTheme } from "../../theme/tokens";
import type { LeaderboardEntry } from "../online/types";

/** Each metal carries its own ink, so the podium reads the same in both themes. */
const metals = {
  1: {
    ring: "#FFC21F",
    coin: ["#FFE27A", "#F7A90C"],
    block: ["#FFD85C", "#FFF1BF"],
    ink: "#4A2C00",
  },
  2: {
    ring: "#9FB0CE",
    coin: ["#F4F7FD", "#A3B2CE"],
    block: ["#BFCDE8", "#EDF2FC"],
    ink: "#1B2A4B",
  },
  3: {
    ring: "#EE8746",
    coin: ["#FFC49A", "#DE7430"],
    block: ["#FBA873", "#FFE6D5"],
    ink: "#4E1F04",
  },
} as const;
type Place = keyof typeof metals;
const LEAF = "M0 0C5-7 14-8 20-3 15 5 6 6 0 0z";
function Laurel({ height, flip }: { height: number; flip?: boolean }) {
  const leaves = [
    [30, 88, -150],
    [18, 74, -128],
    [11, 57, -108],
    [9, 39, -88],
    [14, 22, -66],
    [26, 80, -78],
    [18, 63, -58],
    [14, 45, -40],
    [15, 28, -22],
  ];
  return (
    <Svg
      width={height * 0.46}
      height={height}
      viewBox="0 0 46 100"
      style={{ transform: [{ scaleX: flip ? -1 : 1 }] }}
      aria-hidden
    >
      <Path
        d="M36 95C14 82 5 52 17 12"
        stroke="#E79A0C"
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
      {leaves.map(([x, y, r], i) => (
        <Path
          key={i}
          d={LEAF}
          transform={`translate(${x} ${y}) rotate(${r}) scale(0.92)`}
          fill={i < 5 ? "#FFC21F" : "#F7A90C"}
        />
      ))}
    </Svg>
  );
}
/** Quiet lavender hills and foliage, in the family of the journey landscape. */
function Backdrop({ dark }: { dark: boolean }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 342 260"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <Circle cx={171} cy={104} r={96} fill={dark ? "#3E3680" : "#FFF0B8"} />
      <Circle cx={171} cy={104} r={70} fill={dark ? "#51479E" : "#FFE48A"} />
      <Ellipse
        cx={52}
        cy={220}
        rx={128}
        ry={112}
        fill={dark ? "#352E6E" : "#CFC2FF"}
      />
      <Ellipse
        cx={290}
        cy={222}
        rx={128}
        ry={116}
        fill={dark ? "#2B2760" : "#BBAAFB"}
      />
      <G fill={dark ? "#2F8C6D" : "#37A87B"}>
        <Path d="M0 178c14-2 24 6 27 20-14 1-24-6-27-20zM2 152c14 2 21 12 20 26-13-3-20-12-20-26zM342 178c-14-2-24 6-27 20 14 1 24-6 27-20zM340 152c-14 2-21 12-20 26 13-3 20-12 20-26z" />
      </G>
    </Svg>
  );
}
/** Real ranked entries only: missing places are never filled in. */
export function Podium({
  entries,
  onPlayer,
}: {
  entries: LeaderboardEntry[];
  onPlayer: (entry: LeaderboardEntry) => void;
}) {
  const { t, locale } = useLanguage(),
    theme = useTheme(),
    { width, fontScale } = useWindowDimensions();
  if (!entries.length) return null;
  const small = width < 360,
    stacked = fontScale > 1.35;
  const order = [2, 1, 3];
  const shown = [...entries].sort((a, b) =>
    stacked ? a.rank - b.rank : order.indexOf(a.rank) - order.indexOf(b.rank),
  );
  return (
    <View
      testID="ranking-podium"
      style={{
        direction: "ltr",
        flexDirection: stacked ? "column" : "row",
        alignItems: stacked ? "stretch" : "flex-end",
        justifyContent: "center",
        gap: stacked ? 14 : 0,
        paddingHorizontal: stacked ? 16 : small ? 4 : 8,
        paddingTop: 18,
        paddingBottom: stacked ? 16 : 0,
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: theme.dark ? "#241F52" : "#E9E3FF",
      }}
    >
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      >
        <Backdrop dark={theme.dark} />
      </View>
      {shown.map((e) => {
        const place = (e.rank in metals ? e.rank : 3) as Place,
          metal = metals[place],
          first = place === 1;
        const avatar = (first ? 84 : 66) - (small ? 12 : 0),
          coin = first ? 38 : 32;
        const portrait = (
          <View style={{ alignItems: "center", zIndex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {first && !stacked && <Laurel height={avatar * 0.95} />}
              <View
                style={{
                  marginHorizontal: first && !stacked ? -8 : 0,
                  borderWidth: first ? 5 : 4,
                  borderColor: metal.ring,
                  borderRadius: 60,
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0px 5px 10px rgba(40, 24, 110, 0.28)",
                }}
              >
                <Avatar variant={e.player.avatar} size={avatar} />
              </View>
              {first && !stacked && <Laurel height={avatar * 0.95} flip />}
            </View>
            <LinearGradient
              colors={metal.coin}
              style={{
                width: coin,
                height: coin,
                marginTop: -coin * 0.48,
                marginBottom: -coin * 0.5,
                borderRadius: coin,
                borderWidth: 2.5,
                borderColor: "#FFFFFF",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Txt
                face="display"
                size={first ? 20 : 17}
                weight="bold"
                color={metal.ink}
                maxFontSizeMultiplier={1}
                style={{ lineHeight: first ? 25 : 21 }}
              >
                {e.rank}
              </Txt>
            </LinearGradient>
          </View>
        );
        const name = (
          <Txt
            face="display"
            size={first ? 17 : 14}
            weight="bold"
            color={stacked ? theme.text : metal.ink}
            numberOfLines={stacked ? 2 : 1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={{ textAlign: stacked ? "left" : "center" }}
          >
            {e.player.name}
          </Txt>
        );
        const xp = (
          <Txt
            // Five and six digits still have to fit a small phone's step.
            size={e.xp >= 100_000 ? 12 : first && e.xp < 10_000 ? 16 : 14}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            weight="semibold"
            color={stacked ? theme.text : metal.ink}
            numberOfLines={1}
            maxFontSizeMultiplier={1.4}
            tabular
          >
            {e.xp.toLocaleString(locale)} XP
          </Txt>
        );
        return (
          // Each column keeps its own height, so every step stands on the floor.
          <View key={e.player.id} style={stacked ? undefined : { flex: 1 }}>
            <Tap
              label={t("ranking.player.label", {
                rank: e.rank,
                name: e.player.name,
                username: e.player.username,
                xp: e.xp,
              })}
              onPress={() => onPlayer(e)}
              style={
                stacked
                  ? {
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 14,
                      paddingBottom: 18,
                    }
                  : { alignItems: "center" }
              }
            >
              {portrait}
              {stacked ? (
                <View style={{ flex: 1 }}>
                  {name}
                  {xp}
                </View>
              ) : (
                <LinearGradient
                  colors={metal.block}
                  style={{
                    alignSelf: "stretch",
                    height: first ? 124 : place === 2 ? 98 : 88,
                    alignItems: "center",
                    paddingTop: coin * 0.5 + 8,
                    paddingHorizontal: 5,
                    gap: 1,
                    borderTopLeftRadius: 18,
                    borderTopRightRadius: 18,
                    borderTopWidth: 2.5,
                    borderLeftWidth: 1.5,
                    borderRightWidth: 1.5,
                    borderColor: "#FFFFFF",
                  }}
                >
                  {name}
                  {xp}
                </LinearGradient>
              )}
            </Tap>
          </View>
        );
      })}
    </View>
  );
}
