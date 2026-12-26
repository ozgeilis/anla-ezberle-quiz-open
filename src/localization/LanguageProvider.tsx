import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, I18nManager, Platform } from "react-native";
import { getLocales } from "expo-localization";
import {
  deviceLanguage,
  arabicEnabled,
  formatLocale,
  isRightToLeft,
  LANGUAGE_STORAGE_KEY,
  type Language,
} from "./language";
import { translate, type MessageKey } from "./messages";
import { createLanguagePreference } from "./preference";

function preferredLanguages() {
  return getLocales().map((locale) => locale.languageTag);
}
type LanguageContextValue = {
  language: Language;
  locale: string;
  ready: boolean;
  error: "read" | "write" | null;
  selectLanguage: (language: Language) => Promise<boolean>;
  retry: () => Promise<void>;
  t: (
    key: MessageKey,
    values?: Readonly<Record<string, string | number>>,
  ) => string;
};
const LanguageContext = createContext<LanguageContextValue | null>(null);
export function LanguageProvider({ children }: React.PropsWithChildren) {
  const [language, setLanguage] = useState<Language>(() =>
    deviceLanguage(preferredLanguages()),
  );
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<"read" | "write" | null>(null);
  const [manual, setManual] = useState(false);
  const preference = useMemo(
    () =>
      createLanguagePreference(
        LANGUAGE_STORAGE_KEY,
        AsyncStorage,
        (value, saved) => {
          setManual(saved);
          setLanguage(value);
        },
      ),
    [],
  );
  const retry = useCallback(async () => {
    try {
      await preference.load(preferredLanguages());
      setError(null);
    } catch {
      setError("read");
    } finally {
      setReady(true);
    }
  }, [preference]);
  useEffect(() => {
    void Promise.resolve().then(retry);
    return () => preference.cancelPendingRead();
  }, [preference, retry]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && !manual)
        setLanguage(deviceLanguage(preferredLanguages()));
    });
    return () => sub.remove();
  }, [manual]);
  useEffect(() => {
    if (Platform.OS === "web" || !arabicEnabled) return;
    // Native layout direction is fixed at launch. A phone set to Arabic opens
    // right to left at once; a manual switch settles at the next launch.
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(isRightToLeft(language));
  }, [language]);
  useEffect(() => {
    if (Platform.OS === "web") {
      document.documentElement.lang = language;
      document.documentElement.dir = isRightToLeft(language) ? "rtl" : "ltr";
      document.title = translate(language, "app.title");
    }
  }, [language]);
  const selectLanguage = useCallback(
    async (value: Language) => {
      try {
        await preference.select(value);
        setError(null);
        return true;
      } catch {
        setError("write");
        return false;
      }
    },
    [preference],
  );
  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      locale: formatLocale[language],
      ready,
      error,
      selectLanguage,
      retry,
      t: (key, values) => translate(language, key, values),
    }),
    [language, ready, error, selectLanguage, retry],
  );
  // No key on children: language selection never remounts Auth/game providers.
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is required");
  return context;
}
