import { useLanguage } from "../../localization/LanguageProvider";
import React, { useEffect, useRef, useState } from "react";
import { AppState, Platform, useWindowDimensions, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { QuestionClock } from "../../domain/game/question-clock";
import { Txt, useReducedMotion } from "../../components/ui";
import { useTheme } from "../../theme/tokens";
import { useSound } from "../audio/SoundProvider";
// This leaf alone ticks; no second-by-second state travels into GameProvider.
export function QuestionCountdown({
  clock,
  stopped,
  compact = false,
  onExpire,
}: {
  clock: QuestionClock;
  stopped: boolean;
  /** A smaller ring, where the answers need the height. */
  compact?: boolean;
  onExpire: () => void;
}) {
  const { t } = useLanguage();
  const [remaining, setRemaining] = useState(() => clock.remaining());
  const last = useRef(Math.ceil(clock.remaining() / 1000)),
    { setTicking } = useSound();
  const theme = useTheme(),
    reduced = useReducedMotion();
  const { fontScale } = useWindowDimensions();
  // Grow the ring with its text; bound both lines to the ring's inner width.
  const diameter = (compact ? 64 : 88) * Math.min(1.4, Math.max(1, fontScale));
  useEffect(() => {
    if (stopped) return;
    const update = () => {
      const ms = clock.remaining();
      const active =
        AppState.currentState === "active" &&
        (Platform.OS !== "web" || document.visibilityState !== "hidden");
      if (!ms) {
        setRemaining(0);
        setTicking(false);
        onExpire();
        return;
      }
      if (!active) return setTicking(false);
      setRemaining(ms);
      const second = Math.ceil(ms / 1000);
      // The clock's sound begins with a change of the number and then runs by itself.
      if (second !== last.current) {
        last.current = second;
        setTicking(true);
      }
    };
    update();
    const timer = setInterval(update, reduced ? 250 : 100);
    const listener = AppState.addEventListener("change", update);
    return () => {
      clearInterval(timer);
      setTicking(false);
      listener.remove();
    };
  }, [clock, stopped, setTicking, reduced, onExpire]);
  const seconds = Math.ceil(remaining / 1000),
    fraction = remaining / clock.limitMs;
  const ink = !stopped && seconds <= 3 ? theme.danger : theme.accent;
  return (
    <View
      accessible
      accessibilityLabel={
        stopped
          ? t("quiz.timer.stopped")
          : t("quiz.timer.remaining", { seconds })
      }
      style={{
        width: diameter,
        height: diameter,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={diameter}
        height={diameter}
        viewBox="0 0 88 88"
        accessible={Platform.OS === "web" ? undefined : false}
        aria-hidden
      >
        <Circle
          cx={44}
          cy={44}
          r={38}
          fill={theme.card}
          stroke={theme.track}
          strokeWidth={7}
        />
        <Circle
          cx={44}
          cy={44}
          r={38}
          fill="none"
          stroke={ink}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 38}`}
          strokeDashoffset={
            (1 - Math.max(0, Math.min(1, fraction))) * 2 * Math.PI * 38
          }
          rotation={-90}
          origin="44,44"
        />
      </Svg>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: diameter * 0.14,
          right: diameter * 0.14,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Txt
          size={compact ? 23 : 30}
          face="display"
          weight="bold"
          color={ink}
          tabular
          numberOfLines={1}
          maxFontSizeMultiplier={1.4}
          style={{ lineHeight: compact ? 25 : 33, includeFontPadding: false }}
        >
          {seconds}
        </Txt>
        <Txt
          size={compact ? 11 : 12}
          weight="bold"
          numberOfLines={1}
          maxFontSizeMultiplier={1.4}
          style={{ lineHeight: compact ? 12 : 14, includeFontPadding: false }}
        >
          {t("quiz.timer.unit")}
        </Txt>
      </View>
    </View>
  );
}
