import { useLanguage } from "../../localization/LanguageProvider";
import React, { useDeferredValue, useMemo, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Button, Card, Page, TextAction, Txt } from "../../components/ui";
import { availableQuestions } from "../../content/questions";
import { useGame } from "../../storage/GameProvider";
import { useTheme } from "../../theme/tokens";
import { CategoryArtwork } from "./CategoryArtwork";
import { CategoryDifficulty } from "./CategoryDifficulty";
import { categoryOptions } from "./learning-options";
import { PreparationSelection, preparationStatus } from "./preparation";

export function PreparationScreen({
  initial,
}: {
  initial: PreparationSelection;
}) {
  const { t: translate } = useLanguage();
  const router = useRouter();
  const [selection, setSelection] = useState(initial),
    [attempted, setAttempted] = useState(false);
  const assessed = useDeferredValue(selection),
    assessing = assessed !== selection;
  const {
      start,
      startError,
      clearStartError,
      ready,
      session,
      data,
      storageError,
    } = useGame(),
    t = useTheme(),
    { fontScale } = useWindowDimensions();
  const status = useMemo(
    () => preparationStatus(availableQuestions, assessed, data.games),
    [assessed, data.games],
  );
  const option = categoryOptions(availableQuestions).find(
    (c) => c.id === selection.playCategory,
  );
  const title = selection.playCategory
    ? translate(`category.${selection.playCategory}.title`)
    : selection.topic
      ? translate(`topic.${selection.topic}`)
      : selection.category === "mixed"
        ? translate("category.mixed")
        : translate("prepare.chooseCategory");
  const chooseCategory = () =>
    router.push({
      pathname: "/categories",
      params: selection.difficulty ? { difficulty: selection.difficulty } : {},
    });
  const play = (allowReplay = false) => {
    if (
      assessing ||
      (!status.canStart && !allowReplay) ||
      !ready ||
      session ||
      storageError ||
      (!selection.playCategory && !selection.category && !selection.topic) ||
      (!selection.difficulty && !selection.stage)
    )
      return;
    if (
      start(
        "mixed",
        undefined,
        selection.difficulty,
        selection.topic,
        selection.stage,
        {
          playCategory: selection.playCategory,
          ...(allowReplay ? { allowReplay: true } : {}),
        },
      )
    )
      router.push("/quiz");
    else setAttempted(true);
  };
  return (
    <Page
      title={translate("prepare.title")}
      onBack={() =>
        router.canGoBack() ? router.back() : router.replace("/categories")
      }
    >
      <View style={{ gap: 20 }}>
        <Card style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: fontScale > 1.5 ? "column" : "row",
              gap: 12,
              alignItems: "center",
            }}
          >
            {option && (
              <View style={{ width: 72 }}>
                <CategoryArtwork id={option.artwork} />
              </View>
            )}
            <View style={{ flex: 1, gap: 4 }}>
              <Txt size={16} weight="semibold">
                {title}
              </Txt>
              <Txt size={12} color={t.muted}>
                {translate("prepare.hint")}
              </Txt>
            </View>
          </View>
          <TextAction
            title={translate("prepare.changeCategory")}
            onPress={chooseCategory}
          />
        </Card>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={translate("difficulty.select")}
          style={{ gap: 12 }}
        >
          <Txt size={18} weight="bold" accessibilityRole="header">
            {translate("difficulty.title")}
          </Txt>
          <View
            style={{
              flexDirection: fontScale > 1.4 ? "column" : "row",
              gap: 8,
            }}
          >
            {(["easy", "medium", "hard"] as const).map((level) => (
              <View key={level} style={{ flex: 1 }}>
                <CategoryDifficulty
                  level={level}
                  selected={selection.difficulty === level}
                  onPress={() => {
                    setSelection((s) => ({
                      ...s,
                      difficulty: level,
                      stage: undefined,
                    }));
                    setAttempted(false);
                    clearStartError();
                  }}
                />
              </View>
            ))}
          </View>
          {selection.stage && (
            <Txt size={12}>
              {translate("prepare.legacyStage", {
                stage: translate(`stage.${selection.stage}`),
              })}
            </Txt>
          )}
        </View>
        <View testID="category-start-panel" style={{ gap: 12 }}>
          <Txt size={14} weight="semibold">
            {title} ·{" "}
            {selection.difficulty
              ? translate(`difficulty.${selection.difficulty}`)
              : selection.stage
                ? translate(`stage.${selection.stage}`)
                : translate("difficulty.choose")}
          </Txt>
          {!status.canStart && (
            <Txt size={13} color={t.muted} accessibilityLiveRegion="polite">
              {translate(status.messageKey)}
            </Txt>
          )}
          {attempted && startError && (
            <Txt accessibilityRole="alert" color={t.danger}>
              {startError}
            </Txt>
          )}
          <Button
            title={translate(assessing ? "prepare.preparing" : "prepare.start")}
            icon="play"
            disabled={
              assessing ||
              !status.canStart ||
              !ready ||
              !!session ||
              !!storageError
            }
            onPress={() => play()}
          />
          {"canReplay" in status && status.canReplay === true && !session && (
            <Button
              title={translate("prepare.replay")}
              variant="outline"
              disabled={assessing || !ready || !!storageError}
              onPress={() => play(true)}
            />
          )}
          {!!storageError && (
            <Txt accessibilityRole="alert">{storageError}</Txt>
          )}
          {session && (
            <>
              <Txt>{translate("prepare.active")}</Txt>
              <Button
                title={translate("prepare.resume")}
                variant="outline"
                onPress={() => router.push("/quiz")}
              />
            </>
          )}
          <TextAction
            title={translate("prepare.back")}
            onPress={chooseCategory}
          />
        </View>
      </View>
    </Page>
  );
}
