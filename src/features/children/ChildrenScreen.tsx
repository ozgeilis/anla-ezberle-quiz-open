import { childSourceLabel } from "./source-label";
import { childPalette } from "../../theme/palette";
import { ChildrenCatalogue } from "./ChildrenCatalogue";
import { ChildRoundView } from "./ChildRoundView";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, ScrollView, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Icon, Tap, Txt } from "../../components/ui";
import { serverLanguage } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { type ChildTopic } from "../../content/children/model";
import { playableChildQuestions } from "../../content/children/catalog";
import { useChildSafety } from "./ChildSafetyProvider";
import { childCopy } from "./copy";
import {
  CHILD_PROGRESS_KEY,
  createChildRound,
  answerChildRound,
  finishChildRound,
  type ChildRound,
  type ChildRecord,
} from "./round";
import { decodeChildHistory, appendChildRecord } from "./history";
const { ink, muted, edge } = childPalette;
/** Offline-only learning. This component is mounted outside ALL ad/Auth/social/push providers. */
export function ChildrenScreen() {
  const { language } = useLanguage();
  const copy = childCopy[serverLanguage(language)];
  const safety = useChildSafety();
  const [topic, setTopic] = useState<ChildTopic | null>(null);
  const [round, setRound] = useState<ChildRound | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<ChildRecord | null>(null);
  const [history, setHistory] = useState<ChildRecord[]>([]);
  const historyRef = useRef<ChildRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveError, setSaveError] = useState(false);
  const saving = useRef(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem(CHILD_PROGRESS_KEY)
      .then((raw) => {
        const records = decodeChildHistory(raw);
        if (alive) {
          historyRef.current = records;
          setHistory(records);
          setLoaded(true);
          setSaveError(false);
        }
      })
      .catch(() => {
        if (alive) setSaveError(true);
      });
    return () => {
      alive = false;
    };
  }, [loadAttempt]);
  const goHome = useCallback(async () => {
    // Never discard a completed record while its write is pending/failed.
    if (saving.current || (saveError && result !== null)) return;
    await safety.leave();
  }, [safety, saveError, result]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      void goHome();
      return true;
    });
    return () => sub.remove();
  }, [goHome]);
  const pool = topic
    ? playableChildQuestions.filter((q) => q.topic === topic)
    : playableChildQuestions;
  const start = () => {
    if (pool.length < 10 || !loaded || saveError) return;
    setRound(createChildRound(pool, serverLanguage(language)));
    setResult(null);
    setChosen(null);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const store = async (record: ChildRecord) => {
    if (saving.current || !loaded) return;
    saving.current = true;
    try {
      const records = appendChildRecord(historyRef.current, record);
      await AsyncStorage.setItem(
        CHILD_PROGRESS_KEY,
        JSON.stringify({ version: 1, records }),
      );
      historyRef.current = records;
      setHistory(records);
      setSaveError(false);
      setRound(null);
      setResult(record);
    } catch {
      setSaveError(true);
      setRound(null);
      setResult(record);
    } finally {
      saving.current = false;
    }
  };
  const question = round
    ? playableChildQuestions.find(
        (q) => q.id === round.ids[round.answers.length],
      )
    : undefined;
  const next = async () => {
    if (!round || chosen === null) return;
    const advanced = answerChildRound(round, chosen);
    if (advanced.answers.length === advanced.ids.length) {
      const record = finishChildRound(
        advanced,
        playableChildQuestions,
        `children-${Date.now()}`,
        new Date().toISOString(),
      );
      if (record) await store(record);
    } else {
      setRound(advanced);
      setChosen(null);
    }
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  return (
    <View
      style={{ flex: 1, backgroundColor: childPalette.background }}
      testID="children-safe-shell"
    >
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderBottomWidth: 1,
          borderColor: edge,
        }}
      >
        <Tap
          label={copy.exit}
          onPress={() => void goHome()}
          disabled={saveError && result !== null}
          style={{
            minHeight: 44,
            paddingHorizontal: 10,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            borderRadius: 12,
            backgroundColor: childPalette.card,
          }}
        >
          <Icon name="arrow-left" size={17} color={ink} />
          <Txt size={12} weight="semibold" color={ink}>
            {copy.exit}
          </Txt>
        </Tap>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={17} weight="semibold" color={ink}>
            {copy.title}
          </Txt>
          <Txt size={11} color={muted}>
            {copy.subtitle}
          </Txt>
        </View>
      </View>
      <ScrollView
        ref={scroll}
        contentContainerStyle={{
          width: "100%",
          maxWidth: 720,
          alignSelf: "center",
          padding: 20,
          gap: 18,
          paddingBottom: 40,
        }}
      >
        <Txt size={10} weight="bold" color={muted} style={{ letterSpacing: 1 }}>
          {copy.safe}
        </Txt>
        {!round && !result && (
          <ChildrenCatalogue
            topic={topic}
            setTopic={setTopic}
            completedRounds={history.length}
            eligibleCount={pool.length}
            canStart={pool.length >= 10 && loaded && !saveError}
            start={start}
          />
        )}
        {round && question && (
          <ChildRoundView
            round={round}
            question={question}
            chosen={chosen}
            setChosen={setChosen}
            next={next}
          />
        )}
        {result && (
          <>
            <View
              style={{
                padding: 28,
                alignItems: "center",
                gap: 12,
                backgroundColor: "#E3EDCC",
                borderRadius: 28,
              }}
            >
              <Icon name="star" size={48} color="#8A681F" />
              <Txt color={ink} size={27} weight="bold">
                {copy.results}
              </Txt>
              <Txt color={ink} size={36} weight="bold" tabular>
                {result.correct} / 10
              </Txt>
              <Txt color={muted}>{saveError ? copy.storage : copy.saved}</Txt>
            </View>
            {saveError ? (
              <Button title={copy.save} onPress={() => store(result)} />
            ) : (
              <>
                <Button title={copy.again} onPress={start} variant="mustard" />
                <Button
                  title={copy.back}
                  onPress={() => {
                    setResult(null);
                    setTopic(null);
                  }}
                  variant="outline"
                />
              </>
            )}
            <Txt color={ink} size={20} weight="bold">
              {copy.review}
            </Txt>
            {result.ids.map((id) => {
              const q = playableChildQuestions.find((q) => q.id === id);
              if (!q) return null;
              const tx = q.text[result.language];
              return (
                <View
                  key={id}
                  style={{
                    padding: 18,
                    gap: 8,
                    borderRadius: 20,
                    backgroundColor: childPalette.card,
                    borderWidth: 1,
                    borderColor: edge,
                  }}
                >
                  <Txt color={ink} weight="semibold">
                    {tx.question}
                  </Txt>
                  <Txt color={ink}>{tx.explanation}</Txt>
                  <Txt color={muted} size={11}>
                    {Array.from(
                      new Set(
                        q.sources.map((s) =>
                          childSourceLabel(s, serverLanguage(language)),
                        ),
                      ),
                    ).join(" · ")}
                  </Txt>
                </View>
              );
            })}
          </>
        )}
        {saveError && !loaded && (
          <Button
            title={copy.save}
            onPress={() => setLoadAttempt((value) => value + 1)}
          />
        )}
        {(safety.error || (saveError && !result)) && (
          <Txt accessibilityRole="alert" color={childPalette.error}>
            {copy.storage}
          </Txt>
        )}
      </ScrollView>
    </View>
  );
}
