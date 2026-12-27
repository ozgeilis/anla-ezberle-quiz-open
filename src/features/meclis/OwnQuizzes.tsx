import { randomUUID } from "expo-crypto";
import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Dialog, Button, Icon, Tap, Txt } from "../../components/ui";
import {
  draftProblem,
  fromDraft,
  OPTION_LENGTH,
  OWN_QUESTIONS,
  QUESTION_LENGTH,
  toDraft,
  type OwnQuiz,
  type QuestionDraft,
} from "../../domain/meclis/model";
import { useLanguage } from "../../localization/LanguageProvider";
import { meclisAnswers } from "../../theme/meclis";
import { errorCode, meclisRequest } from "./api";
import { meclisErrorText } from "./errors";
import { Heading, Problem } from "./forms";
import {
  BigButton,
  Field,
  INK,
  Panel,
  RoundButton,
  Shape,
  SOFT_INK,
  Stage,
  TopBar,
} from "./parts";
const blank = (): QuestionDraft => ({
  q: "",
  options: ["", "", "", ""],
  correct: 0,
});
interface Draft {
  id: string;
  title: string;
  questions: QuestionDraft[];
}
export function OwnQuizzes({
  onBack,
  onPlay,
}: {
  onBack: () => void;
  onPlay: (quiz: OwnQuiz) => void;
}) {
  const { t } = useLanguage();
  const [quizzes, setQuizzes] = useState<OwnQuiz[] | null>(null),
    [draft, setDraft] = useState<Draft | null>(null),
    [removing, setRemoving] = useState<OwnQuiz | null>(null),
    [problem, setProblem] = useState("");
  const load = useCallback(async () => {
    try {
      setQuizzes((await meclisRequest("quiz_list", {})).quizzes);
      setProblem("");
    } catch (e) {
      setQuizzes((old) => old ?? []);
      setProblem(meclisErrorText(t, errorCode(e)));
    }
  }, [t]);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);
  if (draft)
    return (
      <QuizEditor
        draft={draft}
        onChange={setDraft}
        onBack={() => setDraft(null)}
        onSaved={() => {
          setDraft(null);
          void load();
        }}
      />
    );
  return (
    <Stage
      tone="entry"
      header={
        <TopBar
          title={t("meclis.own")}
          onBack={onBack}
          backLabel={t("dialog.back")}
        />
      }
      footer={
        <BigButton
          title={t("meclis.own.new")}
          icon="plus"
          onPress={() =>
            setDraft({ id: randomUUID(), title: "", questions: [blank()] })
          }
        />
      }
    >
      <Problem text={problem} />
      {quizzes?.length === 0 && !problem && (
        <Panel style={{ alignItems: "center", paddingVertical: 34 }}>
          <Icon name="edit-3" size={48} color="#FFE27A" />
          <Txt
            size={18}
            weight="heavy"
            color={INK}
            style={{ textAlign: "center" }}
          >
            {t("meclis.own.empty")}
          </Txt>
        </Panel>
      )}
      {quizzes?.map((quiz) => (
        <Panel key={quiz.id}>
          <View style={{ gap: 2 }}>
            <Txt size={20} face="display" weight="bold" color={INK}>
              {quiz.title}
            </Txt>
            <Txt size={14} weight="bold" color={SOFT_INK}>
              {t("meclis.own.count", { count: quiz.questions.length })}
            </Txt>
          </View>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <BigButton
              fill
              compact
              icon="play"
              title={t("meclis.own.play")}
              onPress={() => onPlay(quiz)}
            />
            <RoundButton
              icon="edit-2"
              label={`${t("meclis.own.edit")}: ${quiz.title}`}
              onPress={() =>
                setDraft({
                  id: quiz.id,
                  title: quiz.title,
                  questions: quiz.questions.map(toDraft),
                })
              }
            />
            <RoundButton
              icon="trash-2"
              label={`${t("meclis.own.delete")}: ${quiz.title}`}
              onPress={() => setRemoving(quiz)}
            />
          </View>
        </Panel>
      ))}
      <Dialog
        visible={!!removing}
        title={t("meclis.own.delete.title")}
        onClose={() => setRemoving(null)}
      >
        <Txt>{removing?.title}</Txt>
        <Button
          title={t("meclis.own.delete")}
          variant="danger"
          onPress={async () => {
            if (!removing) return;
            try {
              await meclisRequest("quiz_delete", { id: removing.id });
            } catch (e) {
              setProblem(meclisErrorText(t, errorCode(e)));
            }
            setRemoving(null);
            await load();
          }}
        />
        <Button
          title={t("meclis.stay")}
          variant="outline"
          onPress={() => setRemoving(null)}
        />
      </Dialog>
    </Stage>
  );
}
function QuizEditor({
  draft,
  onChange,
  onBack,
  onSaved,
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onBack: () => void;
  onSaved: () => void;
}) {
  const { t, language } = useLanguage();
  const [problem, setProblem] = useState(""),
    [busy, setBusy] = useState(false);
  const edit = (next: Draft) => {
    setProblem("");
    onChange(next);
  };
  const change = (at: number, patch: Partial<QuestionDraft>) =>
    edit({
      ...draft,
      questions: draft.questions.map((q, i) =>
        i === at ? { ...q, ...patch } : q,
      ),
    });
  const save = async () => {
    if (!draft.title.trim()) return setProblem(t("meclis.own.problem.title"));
    for (const [i, question] of draft.questions.entries()) {
      const found = draftProblem(question);
      if (found)
        return setProblem(t(`meclis.own.problem.${found}`, { number: i + 1 }));
    }
    setBusy(true);
    try {
      await meclisRequest("quiz_save", {
        id: draft.id,
        title: draft.title.trim(),
        questions: draft.questions.map((q) => fromDraft(q, language)),
      });
      onSaved();
    } catch (e) {
      setProblem(meclisErrorText(t, errorCode(e)));
      setBusy(false);
    }
  };
  return (
    <Stage
      tone="entry"
      header={
        <TopBar
          title={draft.title || t("meclis.own.new")}
          onBack={onBack}
          backLabel={t("dialog.back")}
        />
      }
      footer={
        <>
          <Problem text={problem} />
          <BigButton
            title={t("meclis.own.save")}
            icon="check"
            disabled={busy}
            onPress={() => void save()}
          />
        </>
      }
    >
      <View style={{ gap: 8 }}>
        <Heading>{t("meclis.own.name")}</Heading>
        <Field
          label={t("meclis.own.name")}
          value={draft.title}
          maxLength={60}
          onChangeText={(title) => edit({ ...draft, title })}
        />
      </View>
      <Txt size={15} weight="bold" color={SOFT_INK}>
        {t("meclis.own.mark")}
      </Txt>
      {draft.questions.map((question, at) => (
        <Panel key={at}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Heading>{t("meclis.own.question", { number: at + 1 })}</Heading>
            {draft.questions.length > 1 && (
              <RoundButton
                icon="trash-2"
                label={`${t("meclis.own.delete")}: ${at + 1}`}
                onPress={() =>
                  edit({
                    ...draft,
                    questions: draft.questions.filter((_, i) => i !== at),
                  })
                }
              />
            )}
          </View>
          <Field
            label={`${t("meclis.own.question", { number: at + 1 })}: ${t("meclis.own.question.hint")}`}
            placeholder={t("meclis.own.question.hint")}
            value={question.q}
            multiline
            maxLength={QUESTION_LENGTH}
            onChangeText={(q) => change(at, { q })}
          />
          {question.options.map((option, i) => {
            const look = meclisAnswers[i]!,
              letter = "ABCD"[i]!,
              on = question.correct === i;
            const label = t(
              i < 2 ? "meclis.own.option" : "meclis.own.option.optional",
              { letter },
            );
            return (
              <View
                key={i}
                style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
              >
                <Tap
                  role="radio"
                  selected={on}
                  label={`${at + 1}: ${t("meclis.own.right", { letter })}`}
                  onPress={() => change(at, { correct: i })}
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 25,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: on ? "#FFFFFF" : look.fill,
                    borderWidth: 3,
                    borderColor: on ? "#07A35E" : "rgba(255,255,255,0.5)",
                  }}
                >
                  {on ? (
                    <Icon name="check" size={28} color="#04743F" />
                  ) : (
                    <Shape name={look.shape} size={24} color={look.ink} />
                  )}
                </Tap>
                <Field
                  label={`${at + 1}: ${label}`}
                  placeholder={label}
                  value={option}
                  maxLength={OPTION_LENGTH}
                  onChangeText={(text) =>
                    change(at, {
                      options: question.options.map((old, n) =>
                        n === i ? text : old,
                      ),
                    })
                  }
                  style={{ flex: 1 }}
                />
              </View>
            );
          })}
        </Panel>
      ))}
      {draft.questions.length < OWN_QUESTIONS && (
        <BigButton
          look="white"
          compact
          icon="plus"
          title={t("meclis.own.add")}
          onPress={() =>
            edit({ ...draft, questions: [...draft.questions, blank()] })
          }
        />
      )}
    </Stage>
  );
}
