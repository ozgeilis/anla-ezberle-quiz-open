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
import { planReminders, type ReminderHour } from "../../domain/reminders/plan";
import {
  answered,
  defaultReminderPreferences,
  mayAskForReminders,
  parseReminderPreferences,
  REMINDER_STORAGE_KEY,
  type ReminderPreferences,
} from "../../domain/reminders/preferences";
import { useLanguage } from "../../localization/LanguageProvider";
import { reminderText } from "../../localization/reminder-presentation";
import { useGameLibrary } from "../../storage/GameProvider";
import { profileSummary } from "../profile/summary";
import {
  askReminderAccess,
  clearShownReminders,
  reminderAccess,
  remindersSupported,
  replaceReminders,
} from "./schedule";
import type { ReminderAccess } from "./types";

interface ReminderValue {
  supported: boolean;
  /** Switched on and allowed by the phone. */
  active: boolean;
  blocked: boolean;
  hour: ReminderHour;
  /** The result screen may offer reminders now. */
  offer: boolean;
  setEnabled(enabled: boolean): Promise<void>;
  setHour(hour: ReminderHour): Promise<void>;
}
const Context = createContext<ReminderValue | null>(null);
export function ReminderProvider({ children }: React.PropsWithChildren) {
  const { language, t } = useLanguage();
  const { games } = useGameLibrary().data;
  const [preferences, setPreferences] = useState<ReminderPreferences | null>(
    null,
  );
  const [access, setAccess] = useState<ReminderAccess>("undetermined");
  // Changes on every return, so the plan always starts from today.
  const [openedAt, setOpenedAt] = useState(() => Date.now());
  useEffect(() => {
    if (!remindersSupported) return;
    let alive = true;
    void AsyncStorage.getItem(REMINDER_STORAGE_KEY)
      .catch(() => null)
      .then((raw) => {
        if (alive) setPreferences(parseReminderPreferences(raw));
      });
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
  const save = useCallback(async (next: ReminderPreferences) => {
    setPreferences(next);
    await AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(next));
  }, []);
  const active = !!preferences?.enabled && access === "granted";
  const hour = (preferences ?? defaultReminderPreferences).hour;
  const channel = t("reminders.title");
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (!remindersSupported || !preferences) return;
    const now = new Date(openedAt);
    const reminders = active
      ? planReminders({
          games,
          streak: profileSummary(games, now).streak,
          hour,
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
  }, [preferences, active, hour, games, language, channel, openedAt]);
  const value = useMemo<ReminderValue>(() => {
    const current = preferences ?? defaultReminderPreferences;
    return {
      supported: remindersSupported && !!preferences,
      active,
      blocked: access === "denied",
      hour,
      offer:
        remindersSupported &&
        !!preferences &&
        access !== "denied" &&
        mayAskForReminders(preferences, openedAt),
      setEnabled: async (enabled) => {
        const allowed = enabled
          ? await askReminderAccess(channel)
          : ("granted" as const);
        if (enabled) setAccess(allowed);
        await save(
          answered(current, enabled && allowed === "granted", Date.now()),
        );
      },
      setHour: (next) => save({ ...current, hour: next }),
    };
  }, [preferences, active, access, hour, openedAt, channel, save]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useReminders() {
  const value = useContext(Context);
  if (!value) throw Error("Reminder provider is missing.");
  return value;
}
