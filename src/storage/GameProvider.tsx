import {
  openChest as openedChest,
  spendHint as spentHint,
} from "../domain/journey/chests";
import { journeyProgress } from "../domain/journey/progress";
import type { Language } from "../localization/language";
import { createRoundLanguages } from "../localization/round-language";
import { useLanguage } from "../localization/LanguageProvider";
import { englishContentReady } from "../localization/questions/catalog";
import { QuestionClock, questionLimitMs } from "../domain/game/question-clock";
import { GameStage } from "../domain/game/stages";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persistChange } from "./persist";
import { createStartNotice } from "./startNotice";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CategoryId, Difficulty, CONTENT_CHANNEL } from "../content/questions";
import type { LearningTopicId } from "../content/questions/learning-topics-v1";
import {
  categoryForTopic,
  type PlayCategoryId,
} from "../domain/game/play-categories";
import {
  advanceQuestion,
  answerQuestion,
  expireQuestion,
  createSession,
  finishSession,
  GameRecord,
  Mode,
  Session,
} from "../domain/game/engine";
import type { FreeActivity } from "../domain/journey/activities";
import { canRescue } from "../domain/journey/rescue";
import {
  appendGame,
  emptyData,
  Profile,
  validRecord,
  StoredData,
} from "./schema";
import {
  openFor,
  openLast,
  type OpenProgress,
  type OwnerQuestion,
} from "./owners";

interface GameContext {
  data: StoredData;
  /** The account this progress belongs to; null until one has claimed it. */
  owner: string | null;
  /** Set while the player must say whether unlabelled progress is theirs. */
  ownerQuestion: OwnerQuestion | null;
  /** Open this account's own progress in place of anyone else's. */
  openOwner(actor: string, claim?: boolean): Promise<void>;
  ready: boolean;
  getSnapshot(): Pick<GameContext, "data" | "owner" | "session" | "result">;
  storageError: string | null;
  session: Session | null;
  questionLanguage: Language;
  result: GameRecord | null;
  saving: boolean;
  start: (
    mode?: Mode,
    focus?: CategoryId,
    difficulty?: Difficulty,
    learningTopic?: LearningTopicId,
    stage?: GameStage,
    options?: {
      playCategory?: PlayCategoryId;
      allowReplay?: boolean;
      quickPlay?: boolean;
      journeyStage?: number;
      activity?: FreeActivity;
      extraQuest?: boolean;
    },
  ) => boolean;
  startError: string | null;
  clearStartError(): void;
  questionClock: QuestionClock | null;
  openQuestion: (id: string, cursor: number) => void;
  expire: () => void;
  answer: (option: number) => void;
  next: () => void;
  abandon: () => void;
  finish: () => Promise<void>;
  saveResult: () => Promise<void>;
  /** Records the single last question of the shown journey result. */
  rescueResult: (
    questionId: string,
    optionId: string | null,
  ) => Promise<boolean>;
  /** Opens an earned chest once; false when nothing was opened. */
  openChest: (chest: number) => Promise<boolean>;
  /** Takes one free hint; false when there is none left. */
  spendHint: () => Promise<boolean>;
  updateShowcase: (ids: string[]) => Promise<boolean>;
  updateProfile: (profile: Partial<Profile>) => Promise<boolean>;
  retryRead: () => Promise<void>;
}
const Context = createContext<GameContext | null>(null);
const LibraryContext = createContext<{
  data: StoredData;
  start: GameContext["start"];
  openChest: GameContext["openChest"];
} | null>(null);
const DisplayContext = createContext<{
  profile: Profile;
  ready: boolean;
} | null>(null);
export function GameProvider({ children }: React.PropsWithChildren) {
  const { language, t: translate } = useLanguage();
  const [data, setData] = useState<StoredData>(emptyData);
  const dataRef = useRef(data);
  const [owner, setOwner] = useState<string | null>(null);
  const [ownerQuestion, setOwnerQuestion] = useState<OwnerQuestion | null>(
    null,
  );
  const place = useRef<{ owner: string | null; key: string } | null>(null);
  // The account whose progress is wanted, also while opening it has failed.
  const wanted = useRef<{ actor: string; claim?: boolean } | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [startNotice] = useState(() => createStartNotice(setStartError));
  useEffect(() => startNotice.dispose, [startNotice]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const writable = useRef(false);
  const [session, setSession] = useState<Session | null>(null);
  const [roundLanguages] = useState(createRoundLanguages);
  const clockRef = useRef<QuestionClock | null>(null);
  const [questionClock, setQuestionClock] = useState<QuestionClock | null>(
    null,
  );
  const sessionRef = useRef<Session | null>(null);
  const [result, setResult] = useState<GameRecord | null>(null);
  const resultRef = useRef<GameRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const getSnapshot = useCallback(
    () => ({
      data: dataRef.current,
      owner: place.current?.owner ?? null,
      session: sessionRef.current,
      result: resultRef.current,
    }),
    [],
  );
  const queue = useRef(Promise.resolve());
  const show = useCallback((opened: OpenProgress) => {
    place.current = { owner: opened.owner, key: opened.key };
    dataRef.current = opened.data;
    setData(opened.data);
    setOwner(opened.owner);
    writable.current = true;
    setStorageError(null);
  }, []);
  const unreadable = useCallback(() => {
    writable.current = false;
    setStorageError(
      "Yerel kayıt okunamadı. Mevcut veri korunuyor; puan ve profil kaydı kapalı.",
    );
  }, []);
  const commit = useCallback(
    (transform: (current: StoredData) => StoredData): Promise<boolean> => {
      let success = false;
      const task = queue.current.then(async () => {
        const key = place.current?.key;
        if (!writable.current || !key) return;
        try {
          const next = await persistChange(
            dataRef.current,
            transform,
            (value) => AsyncStorage.setItem(key, value),
          );
          dataRef.current = next;
          setData(next);
          setStorageError(null);
          success = true;
        } catch {
          setStorageError(
            "Kayıt tamamlanamadı. Önceki verin korundu; yeniden kaydetmeyi deneyebilirsin.",
          );
        }
      });
      queue.current = task.catch(() => {});
      return task.then(() => success);
    },
    [],
  );
  const setCurrent = useCallback((value: Session | null) => {
    if (
      value?.timingVersion !== undefined &&
      value.questionOpenedAt !== undefined
    ) {
      if (
        !clockRef.current ||
        value.id !== sessionRef.current?.id ||
        value.cursor !== sessionRef.current?.cursor
      ) {
        clockRef.current = new QuestionClock(
          value.questionOpenedAt,
          undefined,
          0,
          questionLimitMs(value.timingVersion, value.questionIds[value.cursor]),
        );
        setQuestionClock(clockRef.current);
      }
    } else {
      clockRef.current = null;
      setQuestionClock(null);
    }
    sessionRef.current = value;
    setSession(value);
  }, []);
  // Queued with the saves: a finished round always reaches its own account
  // before another account's progress is opened.
  const openWanted = useCallback(() => {
    const task = queue.current.then(async () => {
      const target = wanted.current;
      if (target && place.current?.owner === target.actor && writable.current)
        return;
      try {
        const opened = target
          ? await openFor(AsyncStorage, target.actor, target.claim)
          : await openLast(AsyncStorage);
        if (target !== wanted.current) return;
        if ("ask" in opened) {
          setOwnerQuestion(opened);
          return;
        }
        if (place.current && place.current.key !== opened.key) {
          setCurrent(null);
          resultRef.current = null;
          setResult(null);
        }
        setOwnerQuestion(null);
        show(opened);
      } catch {
        unreadable();
      } finally {
        setReady(true);
      }
    });
    queue.current = task.catch(() => {});
    return task;
  }, [setCurrent, show, unreadable]);
  const retryRead = openWanted;
  const openOwner = useCallback(
    (actor: string, claim?: boolean) => {
      wanted.current = { actor, claim };
      return openWanted();
    },
    [openWanted],
  );
  useEffect(() => {
    void openWanted();
  }, [openWanted]);
  const start = useCallback(
    (
      mode: Mode = "mixed",
      focus?: CategoryId,
      difficulty?: Difficulty,
      learningTopic?: LearningTopicId,
      stage?: GameStage,
      options?: {
        playCategory?: PlayCategoryId;
        allowReplay?: boolean;
        quickPlay?: boolean;
        journeyStage?: number;
        activity?: FreeActivity;
        extraQuest?: boolean;
      },
    ) => {
      if (!ready || sessionRef.current) return false;
      if (language === "en" && !englishContentReady) {
        startNotice.show(translate("language.unavailable"));
        return false;
      }
      if (
        !writable.current ||
        (resultRef.current &&
          !dataRef.current.games.some((g) => g.id === resultRef.current!.id))
      ) {
        startNotice.show(
          "Önce kayıtlarını yükle veya son yarışmanı yeniden kaydet. Soru geçmişin güvenle okunmadan yeni tur başlatılamaz.",
        );
        return false;
      }
      try {
        const created = createSession(mode, focus, Date.now(), {
          timed: true,
          channel: CONTENT_CHANNEL,
          language,
          difficulty,
          playCategory:
            options?.playCategory ??
            (learningTopic ? categoryForTopic(learningTopic) : undefined),
          stage,
          history: dataRef.current.games,
          allowReplay: options?.allowReplay,
          quickPlay: options?.quickPlay,
          journeyStage: options?.journeyStage,
          activity: options?.activity,
          extraQuest: options?.extraQuest,
        });
        if (resultRef.current) roundLanguages.forget(resultRef.current.id);
        roundLanguages.bind(created.id, language);
        resultRef.current = null;
        setResult(null);
        startNotice.clear();
        delete created.questionOpenedAt;
        setCurrent(created);
        return true;
      } catch (error) {
        startNotice.show(
          error instanceof Error ? error.message : "Yarışma başlatılamadı.",
        );
        return false;
      }
    },
    [ready, setCurrent, startNotice, language, translate, roundLanguages],
  );
  const openQuestion = useCallback(
    (id: string, cursor: number) => {
      const current = sessionRef.current;
      if (
        !current ||
        current.id !== id ||
        current.cursor !== cursor ||
        current.timingVersion === undefined ||
        current.questionOpenedAt !== undefined ||
        current.answers.some(
          (a) => a.questionId === current.questionIds[cursor],
        )
      )
        return;
      setCurrent({
        ...current,
        questionOpenedAt: Math.max(
          Date.now(),
          current.answers.at(-1)?.at ?? current.startedAt,
        ),
      });
    },
    [setCurrent],
  );
  const answer = (option: number) => {
    if (sessionRef.current)
      setCurrent(
        answerQuestion(
          sessionRef.current,
          option,
          clockRef.current ? Math.floor(clockRef.current.now()) : Date.now(),
        ),
      );
  };
  const expire = () => {
    if (sessionRef.current && clockRef.current)
      setCurrent(
        expireQuestion(sessionRef.current, Math.floor(clockRef.current.now())),
      );
  };
  const next = () => {
    const current = sessionRef.current;
    if (!current) return;
    const next = advanceQuestion(
      current,
      clockRef.current ? Math.floor(clockRef.current.now()) : Date.now(),
    );
    if (next === current) return;
    if (next.timingVersion !== undefined) delete next.questionOpenedAt;
    setCurrent(next);
  };
  const abandon = () => {
    if (sessionRef.current) roundLanguages.forget(sessionRef.current.id);
    setCurrent(null);
  };
  const saveResult = async () => {
    const completed = resultRef.current;
    if (!completed) return;
    setSaving(true);
    await commit((current) => appendGame(current, completed));
    setSaving(false);
  };
  const finish = async () => {
    if (!sessionRef.current) return;
    const completed = finishSession(sessionRef.current);
    resultRef.current = completed;
    setResult(completed);
    setCurrent(null);
    setSaving(true);
    await commit((current) => appendGame(current, completed));
    setSaving(false);
  };
  const rescueResult = async (questionId: string, optionId: string | null) => {
    const current = resultRef.current;
    if (!current || !canRescue(current)) return false;
    const updated: GameRecord = {
      ...current,
      rescue: { questionId, optionId, at: Date.now() },
    };
    if (!validRecord(updated)) return false;
    const saved = await commit((data) => ({
      ...data,
      games: data.games.map((g) =>
        g.id === updated.id && !g.rescue ? updated : g,
      ),
    }));
    if (saved && resultRef.current?.id === updated.id) {
      resultRef.current = updated;
      setResult(updated);
    }
    return saved;
  };
  const openChest = useCallback(
    async (chest: number) => {
      let opened = false;
      const saved = await commit((current) => {
        const next = openedChest(
          current,
          journeyProgress(current.games),
          chest,
        );
        opened = next !== current;
        return next;
      });
      return saved && opened;
    },
    [commit],
  );
  const spendHint = async () => {
    let spent = false;
    const saved = await commit((current) => {
      const next = spentHint(current);
      spent = next !== current;
      return next;
    });
    return saved && spent;
  };
  const updateProfile = (profile: Partial<Profile>) =>
    commit((current) => ({
      ...current,
      profile: { ...current.profile, ...profile },
    }));
  const display = useMemo(
    () => ({ profile: data.profile, ready }),
    [data.profile, ready],
  );
  const library = useMemo(
    () => ({ data, start, openChest }),
    [data, start, openChest],
  );
  return (
    <LibraryContext.Provider value={library}>
      <DisplayContext.Provider value={display}>
        <Context.Provider
          value={{
            data,
            owner,
            ownerQuestion,
            openOwner,
            ready,
            storageError,
            session,
            questionLanguage:
              roundLanguages.get(session?.id ?? result?.id) ?? language,
            result,
            saving,
            start,
            startError,
            clearStartError: startNotice.clear,
            questionClock,
            openQuestion,
            expire,
            answer,
            next,
            abandon,
            finish,
            saveResult,
            rescueResult,
            getSnapshot,
            openChest,
            spendHint,
            updateProfile,
            updateShowcase: (showcase) =>
              commit((current) => ({ ...current, showcase })),
            retryRead,
          }}
        >
          {children}
        </Context.Provider>
      </DisplayContext.Provider>
    </LibraryContext.Provider>
  );
}
export function useGame() {
  const value = useContext(Context);
  if (!value) throw new Error("Oyun sağlayıcısı bulunamadı.");
  return value;
}

export function useGameDisplay() {
  const value = useContext(DisplayContext);
  if (!value) throw Error("Oyun sağlayıcısı bulunamadı.");
  return value;
}

export function useGameLibrary() {
  const value = useContext(LibraryContext);
  if (!value) throw Error("Oyun sağlayıcısı bulunamadı.");
  return value;
}
