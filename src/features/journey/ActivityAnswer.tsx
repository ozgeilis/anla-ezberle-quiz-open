import React, { useEffect, useMemo, useState } from "react";
import { Animated, View } from "react-native";
import { Icon, Tap, Txt, useReducedMotion } from "../../components/ui";
import type { IconName } from "../../components/ui/primitives";
import {
  blankSentence,
  arrange,
  letterPuzzle,
  matchPairs,
  orderItems,
  trueFalseAnswer,
  trueFalseOption,
  type Activity,
  type ActivityQuestion,
  type StageActivity,
} from "../../domain/journey/activities";
import { givenTiles, removedOptions } from "../../domain/journey/hints";
import type { Language } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { homeTile } from "../../theme/palette";
import { useTheme } from "../../theme/tokens";
import { useSound } from "../audio/SoundProvider";
import { AnswerMotion } from "../quiz/AnswerSplash";
import { Arrive } from "../../components/game/Arrive";

/** One look per activity, shared by the map, the sheet and the question. */
export const activityLook: Record<
  StageActivity,
  { icon: IconName; color: string; light: string }
> = {
  quiz: { icon: "help-circle", color: "#00827D", light: "#08A396" },
  word: { icon: "grid", color: "#6A48F0", light: "#8361FF" },
  blank: { icon: "edit-3", color: "#E8402E", light: "#F8644C" },
  truefalse: { icon: "check-square", color: "#2F62D9", light: "#4A80F2" },
  puzzle: { icon: "link", color: "#0A8F5B", light: "#13AB70" },
  mixed: { icon: "award", color: "#B86800", light: "#D98200" },
};
/** The third mistake ends the question, so two are allowed. */
const TRIES = 3;
export function ActivityAnswer({
  activity,
  question,
  language,
  chosen,
  disabled,
  hinted = false,
  onAnswer,
}: {
  activity: Exclude<Activity, "quiz">;
  question: ActivityQuestion;
  language: Language;
  chosen?: number;
  disabled: boolean;
  /** Two wrong options gone, or two letters put in place. */
  hinted?: boolean;
  onAnswer: (option: number) => void;
}) {
  if (activity === "word")
    return (
      <LetterPuzzle
        {...{ question, language, chosen, disabled, hinted, onAnswer }}
      />
    );
  if (activity === "blank")
    return <FillBlank {...{ question, chosen, disabled, hinted, onAnswer }} />;
  if (activity === "order")
    return <OrderItems {...{ question, chosen, disabled, onAnswer }} />;
  if (activity === "match")
    return <MatchPairs {...{ question, chosen, disabled, onAnswer }} />;
  return <TrueFalse {...{ question, chosen, disabled, onAnswer }} />;
}
type Props = Omit<
  React.ComponentProps<typeof ActivityAnswer>,
  "activity" | "language"
>;
function LetterPuzzle({
  question,
  language,
  chosen,
  disabled,
  hinted,
  onAnswer,
}: Props & { language: Language }) {
  const { t } = useLanguage(),
    { play } = useSound(),
    theme = useTheme(),
    reduced = useReducedMotion();
  const { answer, tiles, rtl } = useMemo(
    () => letterPuzzle(question, language),
    [question, language],
  );
  const [picked, setPicked] = useState<number[]>([]),
    [tries, setTries] = useState(TRIES);
  const [given, setGiven] = useState<number[]>([]);
  if (hinted && !given.length) {
    const placed = givenTiles({ answer, tiles }, picked);
    if (placed.length) {
      setGiven(placed);
      setPicked(placed);
    }
  }
  const [shake] = useState(() => new Animated.Value(0));
  const done = chosen !== undefined;
  const violet = homeTile("violet", theme.dark);
  const slots = answer.map((letter, i) =>
    done || i === 0 ? letter : (tiles[picked[i - 1] ?? -1] ?? ""),
  );
  const pick = (tile: number) => {
    const next = [...picked, tile];
    setPicked(next);
    if (next.length < answer.length - 1) return;
    if (next.every((at, i) => tiles[at] === answer[i + 1]))
      return onAnswer(question.correct);
    const left = tries - 1;
    setTries(left);
    if (!left) return onAnswer((question.correct + 1) % 4);
    play("wrong");
    const reset = () => setPicked(given);
    if (reduced) return reset();
    shake.setValue(0);
    Animated.timing(shake, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(reset);
  };
  return (
    <View testID="activity-word" style={{ gap: 18, alignItems: "center" }}>
      <Animated.View
        accessible
        accessibilityLabel={t("activity.word.slots", {
          letters: slots.map((l) => l || "_").join(" "),
        })}
        style={{
          alignSelf: "stretch",
          flexDirection: "row",
          direction: rtl ? "rtl" : "ltr",
          justifyContent: "center",
          gap: 6,
          transform: [
            {
              translateX: shake.interpolate({
                inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                outputRange: [0, -9, 9, -6, 6, 0],
              }),
            },
          ],
        }}
      >
        {slots.map((letter, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              maxWidth: 46,
              height: 54,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 2,
              borderColor: done
                ? theme.success
                : letter
                  ? violet.edge
                  : theme.border,
              backgroundColor: done
                ? theme.successSurface
                : letter
                  ? violet.fill
                  : theme.card,
            }}
          >
            {/* An empty text must not be drawn here: iOS measures it as an "I" of
                zero width and remembers that, so a real I would stay blank. */}
            {!!letter && (
              <Txt
                face="display"
                size={24}
                weight="bold"
                maxFontSizeMultiplier={1.1}
                style={{ alignSelf: "stretch", textAlign: "center" }}
              >
                {letter}
              </Txt>
            )}
          </View>
        ))}
      </Animated.View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 10,
          maxWidth: 340,
        }}
      >
        {tiles.map((letter, i) => {
          const used = picked.includes(i);
          return (
            <Arrive key={i} order={i} count={tiles.length}>
              <Tap
                label={t("activity.word.letter", { letter })}
                disabled={done || disabled || used}
                onPress={() => pick(i)}
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: used || done ? 0.28 : 1,
                  backgroundColor: "#6A48F0",
                  borderBottomWidth: 4,
                  borderColor: "#4527BE",
                }}
              >
                <Txt
                  face="display"
                  size={25}
                  weight="bold"
                  color="#FFFFFF"
                  maxFontSizeMultiplier={1.1}
                  style={{ alignSelf: "stretch", textAlign: "center" }}
                >
                  {letter}
                </Txt>
              </Tap>
            </Arrive>
          );
        })}
      </View>
      {!done && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <Tries count={tries} />
          <Tap
            label={t("activity.word.undo")}
            disabled={picked.length <= given.length || disabled}
            onPress={() => setPicked(picked.slice(0, -1))}
            style={{
              width: 48,
              height: 44,
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.panel,
            }}
          >
            <Icon name="delete" size={22} color={theme.text} />
          </Tap>
        </View>
      )}
    </View>
  );
}
function FillBlank({ question, chosen, disabled, hinted, onAnswer }: Props) {
  const theme = useTheme(),
    { t } = useLanguage();
  const sentence = blankSentence(question);
  if (!sentence) return null;
  const done = chosen !== undefined;
  const removed = hinted && !done ? removedOptions(question) : [];
  const shown = done ? question.options[question.correct] : null;
  return (
    <View testID="activity-blank" style={{ gap: 18 }}>
      <Txt
        size={19}
        weight="medium"
        accessibilityLabel={`${sentence.before} ${shown ?? t("activity.blank.gap")} ${sentence.after}`}
        style={{ lineHeight: 34 }}
      >
        {sentence.before}
        <Txt
          size={19}
          weight="bold"
          color={done ? theme.success : theme.accent}
          style={{ lineHeight: 34 }}
        >
          {
            // Underscores stay on the line; trailing spaces hang off its edge.
            shown ?? "_______"
          }
        </Txt>
        {sentence.after}
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {question.options.map((option, i) => {
          const right = done && i === question.correct,
            wrong = done && chosen === i && !right;
          const tile = homeTile("coral", theme.dark);
          return (
            <Arrive key={i} order={i}>
              <AnswerMotion tone={right ? "right" : wrong ? "wrong" : null}>
                <Tap
                  label={`${"ABCD"[i]}. ${option}`}
                  disabled={done || disabled || removed.includes(i)}
                  sound={false}
                  onPress={() => onAnswer(i)}
                  style={{
                    opacity: removed.includes(i)
                      ? 0.18
                      : done && !right && !wrong
                        ? 0.45
                        : 1,
                    minHeight: 52,
                    paddingHorizontal: 18,
                    paddingVertical: 12,
                    borderRadius: 18,
                    borderWidth: 2,
                    justifyContent: "center",
                    borderColor: right
                      ? theme.success
                      : wrong
                        ? theme.danger
                        : tile.edge,
                    backgroundColor: right
                      ? theme.successSurface
                      : wrong
                        ? theme.dangerSurface
                        : tile.fill,
                  }}
                >
                  <Txt
                    size={17}
                    weight="bold"
                    color={right || wrong ? theme.text : tile.ink}
                  >
                    {option}
                  </Txt>
                </Tap>
              </AnswerMotion>
            </Arrive>
          );
        })}
      </View>
    </View>
  );
}
function TrueFalse({ question, chosen, disabled, onAnswer }: Props) {
  const theme = useTheme(),
    { t } = useLanguage();
  const option = trueFalseOption(question),
    truth = option === question.correct,
    done = chosen !== undefined;
  const blue = homeTile("blue", theme.dark);
  return (
    <View testID="activity-truefalse" style={{ gap: 16 }}>
      <Arrive order={0}>
        <AnswerMotion tone={done ? "right" : null}>
          <View
            accessible
            accessibilityLabel={
              done
                ? t("activity.correct", {
                    answer: question.options[question.correct] ?? "",
                  })
                : question.options[option]
            }
            style={{
              padding: 20,
              borderRadius: 24,
              borderWidth: 2,
              gap: 6,
              borderColor: done ? theme.success : blue.edge,
              backgroundColor: done ? theme.successSurface : blue.fill,
              alignItems: "center",
            }}
          >
            {done && !truth && (
              <Txt
                size={16}
                weight="medium"
                color={theme.danger}
                style={{
                  textAlign: "center",
                  textDecorationLine: "line-through",
                }}
              >
                {question.options[option]}
              </Txt>
            )}
            <Txt
              face="display"
              size={22}
              weight="bold"
              color={done ? theme.success : blue.ink}
              style={{ textAlign: "center" }}
            >
              {question.options[done ? question.correct : option]}
            </Txt>
          </View>
        </AnswerMotion>
      </Arrive>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {([true, false] as const).map((value) => {
          const right = value === truth;
          return (
            <Arrive
              key={String(value)}
              order={value ? 1 : 2}
              style={{ flex: 1 }}
            >
              <Tap
                label={t(value ? "activity.true" : "activity.false")}
                disabled={done || disabled}
                sound={false}
                onPress={() => onAnswer(trueFalseAnswer(question, value))}
                style={{
                  minHeight: 92,
                  borderRadius: 24,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  opacity: done && !right ? 0.35 : 1,
                  backgroundColor: value ? "#0A9A63" : "#E8402E",
                  borderBottomWidth: 5,
                  borderColor: value ? "#067046" : "#B22A1B",
                }}
              >
                <Icon name={value ? "check" : "x"} size={30} color="#FFFFFF" />
                <Txt size={18} weight="bold" color="#FFFFFF">
                  {t(value ? "activity.true" : "activity.false")}
                </Txt>
              </Tap>
            </Arrive>
          );
        })}
      </View>
    </View>
  );
}

/**
 * One circle per allowed mistake, shared by every puzzle that has tries. A
 * mistake turns its circle into a red cross, and the words say what is left.
 */
function Tries({ count }: { count: number }) {
  const { t } = useLanguage(),
    theme = useTheme(),
    reduced = useReducedMotion();
  const allowed = TRIES - 1,
    left = Math.max(0, count - 1),
    last = !left;
  const [pop] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (left === allowed || reduced) return;
    pop.setValue(1.6);
    Animated.spring(pop, {
      toValue: 1,
      friction: 4,
      useNativeDriver: false,
    }).start();
  }, [left, allowed, reduced, pop]);
  const text = last
    ? t("activity.tries.last")
    : t(left === 1 ? "activity.tries.one" : "activity.tries.many", {
        count: left,
      });
  return (
    <View
      testID="activity-tries"
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={text}
      style={{
        alignSelf: "center",
        flexShrink: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 8,
        paddingLeft: 10,
        paddingRight: 16,
        borderRadius: 24,
        borderWidth: 2,
        borderColor: last ? theme.danger : theme.border,
        backgroundColor: last ? theme.dangerSurface : theme.card,
      }}
    >
      {Array.from({ length: allowed }, (_, i) => {
        const used = i >= left;
        return (
          <Animated.View
            key={i}
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: used ? "#E8402E" : "#0A9A63",
              transform: [{ scale: i === left ? pop : 1 }],
            }}
          >
            <Icon name={used ? "x" : "check"} size={18} color="#FFFFFF" />
          </Animated.View>
        );
      })}
      <Txt
        size={15}
        weight="bold"
        color={last ? theme.danger : theme.text}
        style={{ flexShrink: 1 }}
      >
        {text}
      </Txt>
    </View>
  );
}
/** Tap the items in turn; a right tap settles into its numbered place. */
function OrderItems({ question, chosen, disabled, onAnswer }: Props) {
  const theme = useTheme(),
    { t } = useLanguage(),
    { play } = useSound();
  const items = useMemo(() => orderItems(question), [question]);
  const shown = useMemo(
    () => arrange(items.length, `order:${question.id}`),
    [items, question.id],
  );
  const [placed, setPlaced] = useState(0),
    [tries, setTries] = useState(TRIES),
    [slip, setSlip] = useState<number | null>(null);
  const done = chosen !== undefined;
  const settled = done ? items.length : placed;
  const tap = (item: number) => {
    if (item === placed) {
      setSlip(null);
      setPlaced(placed + 1);
      if (placed + 1 === items.length) onAnswer(question.correct);
      else play("select");
      return;
    }
    const left = tries - 1;
    setTries(left);
    setSlip(item);
    if (left) play("wrong");
    else onAnswer((question.correct + 1) % 4);
  };
  const green = homeTile("teal", theme.dark),
    red = homeTile("coral", theme.dark);
  return (
    <View testID="activity-order" style={{ gap: 14 }}>
      <View style={{ gap: 8 }}>
        {items.map((item, i) => (
          <View
            key={i}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              minHeight: 46,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 16,
              borderWidth: 2,
              borderStyle: i < settled ? "solid" : "dashed",
              borderColor: i < settled ? green.edge : theme.border,
              backgroundColor: i < settled ? green.fill : "transparent",
            }}
          >
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: i < settled ? "#0A8F5B" : theme.panel,
              }}
            >
              <Txt
                size={15}
                weight="bold"
                maxFontSizeMultiplier={1.2}
                color={i < settled ? "#FFFFFF" : theme.muted}
              >
                {i + 1}
              </Txt>
            </View>
            {i < settled ? (
              <Txt
                size={16}
                weight="bold"
                color={green.ink}
                style={{ flex: 1 }}
              >
                {item}
              </Txt>
            ) : (
              <View
                accessible
                accessibilityLabel={t("activity.place", { position: i + 1 })}
                style={{ flex: 1, height: 24 }}
              />
            )}
          </View>
        ))}
      </View>
      {!done && (
        <>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 10,
            }}
          >
            {shown
              .filter((item) => item >= placed)
              .map((item) => (
                <Arrive
                  key={item}
                  order={shown.indexOf(item)}
                  count={items.length}
                >
                  <Tap
                    label={items[item]!}
                    disabled={disabled}
                    sound={false}
                    onPress={() => tap(item)}
                    style={{
                      minHeight: 50,
                      paddingHorizontal: 16,
                      paddingVertical: 11,
                      borderRadius: 18,
                      borderBottomWidth: 4,
                      justifyContent: "center",
                      borderColor: slip === item ? red.edge : "#067046",
                      backgroundColor: slip === item ? red.fill : "#0A8F5B",
                    }}
                  >
                    <Txt
                      size={16}
                      weight="bold"
                      color={slip === item ? red.ink : "#FFFFFF"}
                      style={{ textAlign: "center" }}
                    >
                      {items[item]}
                    </Txt>
                  </Tap>
                </Arrive>
              ))}
          </View>
          <Tries count={tries} />
        </>
      )}
    </View>
  );
}
const pairTones = ["teal", "violet", "gold", "blue"] as const;
/** Pick one side, then the other; a found pair takes a colour of its own. */
function MatchPairs({ question, chosen, disabled, onAnswer }: Props) {
  const theme = useTheme(),
    { t } = useLanguage(),
    { play } = useSound();
  const pairs = useMemo(() => matchPairs(question), [question]);
  const sides = useMemo(
    () =>
      [
        arrange(pairs.length, `left:${question.id}`),
        arrange(pairs.length, `right:${question.id}`),
      ] as const,
    [pairs, question.id],
  );
  const [found, setFound] = useState<number[]>([]),
    [tries, setTries] = useState(TRIES),
    [picked, setPicked] = useState<{ side: 0 | 1; pair: number } | null>(null),
    [slip, setSlip] = useState<number | null>(null);
  const done = chosen !== undefined;
  const tap = (side: 0 | 1, pair: number) => {
    setSlip(null);
    if (!picked || picked.side === side) {
      setPicked({ side, pair });
      play("select");
      return;
    }
    setPicked(null);
    if (picked.pair === pair) {
      const next = [...found, pair];
      setFound(next);
      if (next.length === pairs.length) onAnswer(question.correct);
      else play("correct");
      return;
    }
    const left = tries - 1;
    setTries(left);
    setSlip(pair * 2 + side);
    if (left) play("wrong");
    else onAnswer((question.correct + 1) % 4);
  };
  const red = homeTile("coral", theme.dark);
  return (
    <View testID="activity-match" style={{ gap: 16 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {([0, 1] as const).map((side) => (
          <View key={side} style={{ flex: side ? 1.35 : 1, gap: 10 }}>
            {(done ? pairs.map((_, i) => i) : sides[side]).map((pair) => {
              const matched = done || found.includes(pair),
                active = picked?.side === side && picked.pair === pair,
                wrong = slip === pair * 2 + side;
              const tone = homeTile(pairTones[pair % 4]!, theme.dark);
              const text = pairs[pair]![side];
              return (
                <Arrive
                  key={pair}
                  order={sides[side].indexOf(pair) * 2 + side}
                  count={pairs.length * 2}
                >
                  <Tap
                    label={
                      active ? t("activity.match.chosen", { item: text }) : text
                    }
                    selected={active}
                    disabled={matched || disabled}
                    sound={false}
                    onPress={() => tap(side, pair)}
                    style={{
                      opacity: 1,
                      height: 72,
                      paddingHorizontal: 9,
                      paddingVertical: 6,
                      borderRadius: 18,
                      borderWidth: active ? 3 : 2,
                      alignItems: "center",
                      justifyContent: "center",
                      borderColor: matched
                        ? tone.edge
                        : wrong
                          ? red.edge
                          : active
                            ? theme.accent
                            : theme.border,
                      backgroundColor: matched
                        ? tone.fill
                        : wrong
                          ? red.fill
                          : active
                            ? theme.mintSurface
                            : theme.card,
                    }}
                  >
                    <Txt
                      size={side ? 14 : 15}
                      weight="bold"
                      color={matched ? tone.ink : wrong ? red.ink : theme.text}
                      numberOfLines={3}
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                      maxFontSizeMultiplier={1.2}
                      style={{ textAlign: "center" }}
                    >
                      {text}
                    </Txt>
                  </Tap>
                </Arrive>
              );
            })}
          </View>
        ))}
      </View>
      {!done && <Tries count={tries} />}
    </View>
  );
}
