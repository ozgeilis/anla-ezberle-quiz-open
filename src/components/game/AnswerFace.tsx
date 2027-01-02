import React from "react";
import { View } from "react-native";
import { answerVerdicts, meclisAnswers } from "../../theme/meclis";
import { useTheme } from "../../theme/tokens";
import { Icon, Txt } from "../ui";
import { Shape } from "./AnswerShape";

export type AnswerState = "right" | "wrong" | "picked" | "dim" | null;
/**
 * The face of one choice, the same in every game: a solid colour with a thick
 * lower edge. A colour never stands alone: each place also has its own shape,
 * and a known answer gets a mark.
 */
export function AnswerFace({
  index,
  text,
  state = null,
  small,
  hug,
  waiting,
}: {
  index: number;
  text: string;
  state?: AnswerState;
  small?: boolean;
  /** As wide as its word, for choices that stand side by side. */
  hug?: boolean;
  /** The pick is locked until everybody has answered. */
  waiting?: boolean;
}) {
  const theme = useTheme();
  const own = meclisAnswers[index % meclisAnswers.length]!;
  const look =
    state === "right" || state === "wrong" ? answerVerdicts[state] : own;
  const mark =
    state === "right"
      ? "check-circle"
      : state === "wrong"
        ? "x-circle"
        : waiting && state === "picked"
          ? "lock"
          : null;
  return (
    <View
      testID={`answer-face-${index}`}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: hug ? 9 : 12,
        minHeight: small || hug ? 54 : 60,
        paddingHorizontal: hug ? 14 : 16,
        paddingVertical: small ? 6 : 11,
        borderRadius: 20,
        opacity: state === "dim" ? 0.5 : 1,
        backgroundColor: look.fill,
        borderColor: state === "picked" ? theme.text : look.edge,
        borderWidth: state === "picked" ? 3 : 0,
        borderBottomWidth: 5,
      }}
    >
      <Shape name={own.shape} size={small || hug ? 25 : 30} color={look.ink} />
      <Txt
        size={17}
        weight="heavy"
        color={look.ink}
        style={hug ? { flexShrink: 1 } : { flex: 1, minWidth: 0 }}
      >
        {text}
      </Txt>
      {mark && <Icon name={mark} color={look.ink} size={24} />}
    </View>
  );
}
