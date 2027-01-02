import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import { waitingChest } from "../../domain/journey/chests";
import { journeyProgress } from "../../domain/journey/progress";
import { planReminders } from "../../domain/reminders/plan";
import {
  mayAskPhone,
  parseReminderState,
  REMINDER_STORAGE_KEY,
  type ReminderState,
} from "../../domain/reminders/preferences";
import { useLanguage } from "../../localization/LanguageProvider";
import { reminderText } from "../../localization/reminder-presentation";
import { useGameLibrary } from "../../storage/GameProvider";
import { countEvent } from "../ads/measurement";
import { profileSummary } from "../profile/summary";
import {
  askReminderAccess,
  clearShownReminders,
  onReminderOpened,
  reminderAccess,
  remindersSupported,
  replaceReminders,
} from "./schedule";
import type { ReminderAccess } from "./types";

interface ReminderValue {
  /** The phone has not been asked yet and this is a good time for it. */
  wanted: boolean;
  ask(): Promise<void>;
}
const store = (state: ReminderState) =>
  AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(state));
const Context = createContext<ReminderValue | null>(null);
export function ReminderProvider({ children }: React.PropsWithChildren) {
  const { language, t } = useLanguage();
  const { data } = useGameLibrary();
  const { games } = data;
  const chestWaiting = useMemo(
    () => waitingChest(data, journeyProgress(data.games)) !== null,
    [data],
  );
  const [state, setState] = useState<ReminderState | null>(null);
  const [askedNow, setAskedNow] = useState(false);
  const [access, setAccess] = useState<ReminderAccess | null>(null);
  // Changes on every return, so the plan always starts from today.
  const [openedAt, setOpenedAt] = useState(() => Date.now());
  useEffect(() => {
    if (!remindersSupported) return;
    let alive = true;
    void AsyncStorage.getItem(REMINDER_STORAGE_KEY)
      .catch(() => null)
      .then((raw) => {
        const found = parseReminderState(raw);
        if (alive) setState(found);
        if (!found.visited) return store({ ...found, visited: true });
      })
      .catch(() => undefined);
    const look = () => {
      void reminderAccess()
        .then((value) => {
          if (!alive) return;
          setAccess(value);
          setOpenedAt(Date.now());
        })
        .catch(() => undefined);
      void clearShownReminders().catch(() => undefined);
    };
    look();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") look();
    });
    return () => {
      alive = false;
      subscription.remove();
    };
  }, []);
  useEffect(() => onReminderOpened(() => countEvent("reminder_opened")), []);
  const active = access === "granted";
  const channel = t("reminders.title");
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (!remindersSupported) return;
    const now = new Date(openedAt);
    const reminders = active
      ? planReminders({
          games,
          chestWaiting,
          streak: profileSummary(games, now).streak,
          now,
        }).map((reminder) => ({
          at: reminder.at,
          ...reminderText(language, reminder),
        }))
      : [];
    // One list at a time: a later plan always replaces an earlier one.
    queue.current = queue.current
      .then(() => replaceReminders(reminders, channel))
      .catch(() => undefined);
  }, [active, games, chestWaiting, language, channel, openedAt]);
  const wanted =
    remindersSupported &&
    access === "undetermined" &&
    state !== null &&
    !askedNow &&
    mayAskPhone(state, games.length);
  const ask = useCallback(async () => {
    setAskedNow(true);
    try {
      await store({ version: 2, asks: (state?.asks ?? 0) + 1, visited: true });
      setAccess(await askReminderAccess(channel));
    } catch {
      // Without an answer the game simply stays quiet.
    }
  }, [channel, state]);
  const value = useMemo(() => ({ wanted, ask }), [wanted, ask]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useReminders() {
  const value = useContext(Context);
  if (!value) throw Error("Reminder provider is missing.");
  return value;
}
