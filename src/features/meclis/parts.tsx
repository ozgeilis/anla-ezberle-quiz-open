import { LinearGradient } from "expo-linear-gradient";
import createQrCode from "qrcode-generator";
import React, { useEffect, useMemo, useState } from "react";
import {
  Animated,
  ScrollView,
  TextInput,
  View,
  useWindowDimensions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Avatar } from "../../components/game/Artwork";
import {
  Icon,
  Tap,
  Txt,
  useReducedMotion,
  type IconName,
} from "../../components/ui";
import type {
  MeclisPlayer,
  MeclisRoom,
  MeclisTeam,
} from "../../domain/meclis/model";
import { useLanguage } from "../../localization/LanguageProvider";
import {
  meclisAnswers,
  meclisStages,
  meclisTeams,
  type MeclisShape,
  type MeclisStageTone,
} from "../../theme/meclis";
import { fonts } from "../../theme/tokens";

export const INK = "#FFFFFF",
  SOFT_INK = "#F3ECFF",
  GLASS = "rgba(14, 6, 60, 0.32)",
  GLASS_EDGE = "rgba(255, 255, 255, 0.28)";
/** A television or a tablet on its side gets larger type and two columns. */
export function useStageSize() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 860;
  return {
    width,
    height,
    wide, // A short television screen still has to hold all four answers.
    k: wide ? Math.max(1, Math.min(1.7, width / 860, height / 640)) : 1,
  };
}
const PATTERN = Array.from({ length: 9 }, (_, i) => ({
  x: `${(i * 37 + 8) % 100}%` as const,
  y: `${(i * 23 + 6) % 100}%` as const,
  size: 58 + ((i * 29) % 70),
}));
/** Full-bleed colour with a quiet eight-pointed star pattern behind it. */
export function Stage({
  tone,
  children,
  footer,
  header,
  center = false,
}: React.PropsWithChildren<{
  tone: MeclisStageTone;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  center?: boolean;
}>) {
  const { wide } = useStageSize(),
    insets = useSafeAreaInsets();
  return (
    <LinearGradient
      testID={`meclis-stage-${tone}`}
      colors={meclisStages[tone]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        flex: 1,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      <View
        pointerEvents="none"
        aria-hidden
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          overflow: "hidden",
          opacity: 0.09,
        }}
      >
        {PATTERN.map((star, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              left: star.x,
              top: star.y,
              marginLeft: -star.size / 2,
              marginTop: -star.size / 2,
            }}
          >
            <Shape name="star" size={star.size} color="#FFFFFF" />
          </View>
        ))}
      </View>
      {header}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: center ? "center" : "flex-start",
          width: "100%",
          maxWidth: wide ? 1500 : 620,
          alignSelf: "center",
          paddingHorizontal: wide ? 40 : 20,
          paddingTop: 12,
          paddingBottom: 24,
          gap: wide ? 24 : 18,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {!!footer && (
        <View
          style={{
            width: "100%",
            maxWidth: 620,
            alignSelf: "center",
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 16,
            gap: 10,
          }}
        >
          {footer}
        </View>
      )}
    </LinearGradient>
  );
}
/** Our own four shapes: star, crescent, dome and lantern. */
export function Shape({
  name,
  size = 32,
  color = "#FFFFFF",
}: {
  name: MeclisShape;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      {name === "star" && (
        <>
          <Rect x="13" y="13" width="38" height="38" fill={color} />
          <Rect
            x="13"
            y="13"
            width="38"
            height="38"
            fill={color}
            transform="rotate(45 32 32)"
          />
        </>
      )}
      {name === "crescent" && (
        <Path
          d="M44 8A27 27 0 1 0 57 44A22 22 0 0 1 44 8Z"
          transform="translate(3 0)"
          fill={color}
        />
      )}
      {name === "arch" && (
        <Path
          d="M10 58V34C10 21 24 18 32 5C40 18 54 21 54 34V58Z"
          fill={color}
        />
      )}
      {name === "lantern" && (
        <>
          <Path
            d="M32 4V12"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <Path
            d="M22 12H42L52 26L44 50H20L12 26Z M24 54H40V60H24Z"
            fill={color}
          />
        </>
      )}
    </Svg>
  );
}
/** Something that lands with a small bounce, once. */
export function Pop({
  children,
  delay = 0,
  style,
}: React.PropsWithChildren<{ delay?: number; style?: StyleProp<ViewStyle> }>) {
  const reduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return value.setValue(1);
    const spring = Animated.spring(value, {
      toValue: 1,
      delay,
      friction: 5,
      tension: 70,
      useNativeDriver: false,
    });
    spring.start();
    return () => spring.stop();
  }, [value, delay, reduced]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: value.interpolate({
            inputRange: [0, 0.4, 1],
            outputRange: [0, 1, 1],
            extrapolate: "clamp",
          }),
          transform: [
            {
              scale: value.interpolate({
                inputRange: [0, 1],
                outputRange: [0.6, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Panel({
  children,
  style,
}: React.PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return (
    <View
      style={[
        {
          padding: 18,
          gap: 12,
          borderRadius: 26,
          borderWidth: 1.5,
          borderColor: GLASS_EDGE,
          backgroundColor: GLASS,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
const buttonLook = {
  sun: { fill: "#FFC928", edge: "#C98A00", ink: "#3A2300" },
  white: { fill: "#FFFFFF", edge: "#C9BDF2", ink: "#3B1FB0" },
  glass: { fill: GLASS, edge: GLASS_EDGE, ink: "#FFFFFF" },
  red: { fill: "#D12B4A", edge: "#8E1530", ink: "#FFFFFF" },
} as const;
export function BigButton({
  title,
  icon,
  onPress,
  look = "sun",
  disabled,
  compact = false,
  fill = false,
}: {
  title: string;
  icon?: IconName;
  onPress: () => void;
  look?: keyof typeof buttonLook;
  disabled?: boolean;
  compact?: boolean;
  fill?: boolean;
}) {
  const tone = buttonLook[look];
  return (
    <Tap
      label={title}
      fill={fill}
      disabled={disabled}
      onPress={onPress}
      style={{
        minHeight: compact ? 46 : 60,
        borderRadius: compact ? 16 : 22,
        paddingHorizontal: compact ? 14 : 20,
        paddingVertical: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        backgroundColor: tone.fill,
        borderColor: tone.edge,
        borderWidth: look === "glass" ? 1.5 : 0,
        borderBottomWidth: look === "glass" ? 1.5 : 5,
      }}
    >
      {icon && <Icon name={icon} size={compact ? 18 : 22} color={tone.ink} />}
      <Txt
        size={compact ? 15 : 19}
        weight="heavy"
        color={tone.ink}
        style={{ flexShrink: 1, textAlign: "center" }}
      >
        {title}
      </Txt>
    </Tap>
  );
}
export function RoundButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Tap
      label={label}
      onPress={onPress}
      style={{
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: GLASS,
        borderWidth: 1.5,
        borderColor: GLASS_EDGE,
      }}
    >
      <Icon name={icon} size={22} color={INK} />
    </Tap>
  );
}
export function TopBar({
  title,
  onBack,
  backLabel,
  right,
}: {
  title?: string;
  onBack: () => void;
  backLabel: string;
  right?: React.ReactNode;
}) {
  const { wide } = useStageSize();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: wide ? 40 : 20,
        paddingTop: 12,
        paddingBottom: 4,
      }}
    >
      <RoundButton icon="chevron-left" label={backLabel} onPress={onBack} />
      <View style={{ flex: 1, minWidth: 0 }}>
        {!!title && (
          <Txt
            accessibilityRole="header"
            size={wide ? 26 : 20}
            face="display"
            weight="bold"
            color={INK}
            numberOfLines={2}
          >
            {title}
          </Txt>
        )}
      </View>
      {right}
    </View>
  );
}
export function Field({
  label,
  style,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <TextInput
      {...props}
      accessibilityLabel={label}
      placeholderTextColor="#6D6390"
      maxFontSizeMultiplier={1.4}
      style={[
        {
          minHeight: 54,
          borderRadius: 18,
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: "#FFFFFF",
          color: "#24104F",
          fontFamily: fonts.bold,
          fontSize: 18,
        },
        style,
      ]}
    />
  );
}
export function CodeText({ code, size }: { code: string; size: number }) {
  return (
    <Txt
      testID="meclis-code"
      accessibilityLabel={code.split("").join(" ")}
      face="display"
      weight="heavy"
      size={size}
      color={INK}
      tabular
      maxFontSizeMultiplier={1}
      style={{ letterSpacing: size * 0.06, lineHeight: size * 1.18 }}
    >
      {`${code.slice(0, 3)} ${code.slice(3)}`}
    </Txt>
  );
}
/** One path for all dark modules keeps the square light to draw. */
export function QrCode({ value, size }: { value: string; size: number }) {
  const { path, cells } = useMemo(() => {
    const code = createQrCode(0, "M");
    code.addData(value);
    code.make();
    const count = code.getModuleCount();
    let d = "";
    for (let row = 0; row < count; row++)
      for (let col = 0; col < count; col++)
        if (code.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
    return { path: d, cells: count };
  }, [value]);
  return (
    <View
      testID="meclis-qr"
      style={{
        width: size,
        height: size,
        padding: size * 0.07,
        borderRadius: size * 0.1,
        backgroundColor: "#FFFFFF",
      }}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${cells} ${cells}`}>
        <Path d={path} fill="#1C0B4A" />
      </Svg>
    </View>
  );
}
export function TimerRing({
  left,
  total,
  size,
}: {
  /** Seconds, with fractions: the ring moves smoothly. */
  left: number;
  total: number;
  size: number;
}) {
  const { t } = useLanguage();
  const whole = Math.ceil(left),
    urgent = whole <= 5;
  const turn = 2 * Math.PI * 42;
  return (
    <View
      accessibilityRole="timer"
      accessibilityLabel={t("meclis.seconds.left", { seconds: whole })}
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={{ position: "absolute" }}
      >
        <Circle cx="50" cy="50" r="46" fill="rgba(14,6,60,0.4)" />
        <Circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={urgent ? "#FF5A5F" : "#FFC928"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${turn}`}
          strokeDashoffset={turn * (1 - Math.min(1, left / total))}
          transform="rotate(-90 50 50)"
        />
      </Svg>
      <Txt
        size={size * 0.4}
        weight="heavy"
        face="display"
        color={INK}
        tabular
        maxFontSizeMultiplier={1}
        style={{ lineHeight: size * 0.5 }}
      >
        {whole}
      </Txt>
    </View>
  );
}
export function AnswerTile({
  index,
  text,
  onPress,
  dim = false,
  picked = false,
  verdict,
  count,
  size = "row",
  disabled,
}: {
  index: number;
  /** Missing on a phone that only has the coloured buttons. */
  text?: string;
  onPress?: () => void;
  dim?: boolean;
  picked?: boolean;
  verdict?: "right" | "wrong";
  count?: number;
  size?: "row" | "giant";
  disabled?: boolean;
}) {
  const { t } = useLanguage(),
    { k } = useStageSize();
  const look = meclisAnswers[index]!;
  const name = t(`meclis.shape.${look.shape}`);
  const giant = size === "giant";
  const body = (
    <>
      <Shape
        name={look.shape}
        size={giant ? 84 * k : 34 * k}
        color={look.ink}
      />
      {text !== undefined && (
        <Txt
          size={Math.round((giant ? 20 : 17) * k)}
          weight="heavy"
          color={look.ink}
          maxFontSizeMultiplier={1.3}
          style={{
            flex: giant ? undefined : 1,
            textAlign: giant ? "center" : "left",
          }}
        >
          {text}
        </Txt>
      )}
      {count !== undefined && (
        <Txt size={Math.round(18 * k)} weight="heavy" color={look.ink} tabular>
          {count}
        </Txt>
      )}
      {verdict && (
        <Icon
          name={verdict === "right" ? "check-circle" : "x-circle"}
          size={26 * k}
          color={look.ink}
        />
      )}
    </>
  );
  const style: ViewStyle = {
    flex: giant ? 1 : undefined,
    flexDirection: giant ? "column" : "row",
    alignItems: "center",
    justifyContent: giant ? "center" : "flex-start",
    gap: giant ? 10 : 14 * k,
    minHeight: giant ? 130 : 64 * k,
    paddingHorizontal: 16 * k,
    paddingVertical: 10 * k,
    borderRadius: giant ? 28 : 20 * k,
    backgroundColor: look.fill,
    borderColor: picked || verdict === "right" ? "#FFFFFF" : look.edge,
    borderWidth: picked || verdict === "right" ? 4 : 0,
    borderBottomWidth: picked || verdict === "right" ? 4 : 6,
    opacity: dim ? 0.38 : 1,
  };
  const label =
    text === undefined ? name : t("meclis.choice", { shape: name, text });
  return onPress ? (
    <Tap
      fill={giant}
      label={label}
      selected={picked}
      disabled={disabled}
      sound="select"
      onPress={onPress}
      style={style}
    >
      {body}
    </Tap>
  ) : (
    <View accessible accessibilityLabel={label} style={style}>
      {body}
    </View>
  );
}
export function Face({
  avatar,
  size,
  team,
}: {
  avatar: number;
  size: number;
  team?: number | null;
}) {
  const tone = team === null || team === undefined ? null : meclisTeams[team];
  return (
    <View
      style={{
        borderRadius: size,
        borderWidth: Math.max(2, size * 0.06),
        borderColor: tone?.fill ?? "#FFFFFF",
        backgroundColor: "#FFFFFF",
      }}
    >
      <Avatar variant={avatar} size={size} />
    </View>
  );
}
export function TeamBadge({ team, name }: { team: number; name: string }) {
  const tone = meclisTeams[team]!;
  return (
    <View
      style={{
        alignSelf: "center",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 2,
        borderColor: "#FFFFFF",
        backgroundColor: tone.fill,
      }}
    >
      <Txt size={15} weight="heavy" color={tone.ink}>
        {name}
      </Txt>
    </View>
  );
}
/** Teams side by side; the average keeps small and large teams equal. */
export function TeamScores({ teams }: { teams: MeclisTeam[] }) {
  const { k } = useStageSize();
  const best = Math.max(1, ...teams.map((team) => team.score));
  return (
    <View testID="meclis-teams" style={{ gap: 10 * k }}>
      {teams.map((team, i) => {
        const tone = meclisTeams[i]!;
        return (
          <View
            key={i}
            style={{
              height: 48 * k,
              borderRadius: 16 * k,
              overflow: "hidden",
              backgroundColor: GLASS,
              justifyContent: "center",
            }}
          >
            <Grow value={0.3 + 0.7 * (team.score / best)} color={tone.fill} />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 14 * k,
                gap: 10,
              }}
            >
              <Txt
                size={Math.round(17 * k)}
                weight="heavy"
                color={tone.ink}
                numberOfLines={1}
                style={{ flexShrink: 1 }}
              >
                {team.name}
              </Txt>
              <Txt
                size={Math.round(18 * k)}
                weight="heavy"
                color={team.score / best > 0.85 ? tone.ink : "#FFFFFF"}
                tabular
              >
                {team.score}
              </Txt>
            </View>
          </View>
        );
      })}
    </View>
  );
}
/** A bar that grows to its share when it appears. */
function Grow({ value, color }: { value: number; color: string }) {
  const reduced = useReducedMotion();
  const [width] = useState(() => new Animated.Value(reduced ? value : 0));
  useEffect(() => {
    if (reduced) return width.setValue(value);
    const run = Animated.timing(width, {
      toValue: value,
      duration: 700,
      useNativeDriver: false,
    });
    run.start();
    return () => run.stop();
  }, [value, width, reduced]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: color,
        width: width.interpolate({
          inputRange: [0, 1],
          outputRange: ["0%", "100%"],
        }),
      }}
    />
  );
}
export function PlayerRow({
  player,
  me,
  delay,
  detail,
}: {
  player: MeclisPlayer;
  me: boolean;
  delay: number;
  detail?: string;
}) {
  const { t } = useLanguage(),
    { k } = useStageSize();
  const climbed = player.previousRank ? player.previousRank - player.rank : 0;
  return (
    <Pop delay={delay}>
      <View
        accessible
        accessibilityLabel={`${player.rank}. ${player.name}, ${t("meclis.total", { score: player.score })}`}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12 * k,
          paddingVertical: 8 * k,
          paddingHorizontal: 14 * k,
          borderRadius: 20 * k,
          backgroundColor: me ? "#FFC928" : "#FFFFFF",
        }}
      >
        <Txt
          size={Math.round(22 * k)}
          face="display"
          weight="heavy"
          color="#3B1FB0"
          tabular
          style={{ minWidth: 26 * k, textAlign: "center" }}
        >
          {player.rank}
        </Txt>
        <Face avatar={player.avatar} size={42 * k} team={player.team} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt
            size={Math.round(18 * k)}
            weight="heavy"
            color="#24104F"
            numberOfLines={1}
          >
            {player.name}
          </Txt>
          {detail ? (
            <Txt size={Math.round(13 * k)} weight="bold" color="#5A4A86">
              {detail}
            </Txt>
          ) : (
            climbed > 0 && (
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
              >
                <Icon name="arrow-up" size={14 * k} color="#04743F" />
                <Txt size={Math.round(13 * k)} weight="heavy" color="#04743F">
                  {t("meclis.up", { count: climbed })}
                </Txt>
              </View>
            )
          )}
        </View>
        <Txt size={Math.round(20 * k)} weight="heavy" color="#24104F" tabular>
          {player.score}
        </Txt>
      </View>
    </Pop>
  );
}
export function OfflinePill({ show }: { show: boolean }) {
  const { t } = useLanguage();
  if (!show) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        position: "absolute",
        top: 10,
        alignSelf: "center",
        flexDirection: "row",
        gap: 8,
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: "#24104F",
      }}
    >
      <Icon name="wifi-off" size={16} color="#FFC928" />
      <Txt size={14} weight="bold" color="#FFFFFF">
        {t("meclis.offline")}
      </Txt>
    </View>
  );
}
export const leadingTeam = (room: MeclisRoom) => {
  const best = Math.max(...room.teams.map((team) => team.score));
  const leaders = room.teams.filter((team) => team.score === best);
  return leaders.length === 1 ? leaders[0]! : null;
};
