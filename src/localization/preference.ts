import { isLanguage, resolveLanguage, type Language } from "./language";
export interface PreferenceStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
/** Serialize writes, and publish a selection only after durable storage succeeds. */
export function createLanguagePreference(
  key: string,
  storage: PreferenceStorage,
  publish: (language: Language, manual: boolean) => void,
) {
  let revision = 0;
  let queue: Promise<void> = Promise.resolve();
  return {
    async load(preferred: readonly string[]) {
      const current = revision;
      const saved = await storage.getItem(key);
      if (current === revision)
        publish(resolveLanguage(saved, preferred), isLanguage(saved));
    },
    select(language: Language) {
      ++revision;
      const operation = queue.then(async () => {
        await storage.setItem(key, language);
        publish(language, true);
      });
      queue = operation.catch(() => undefined);
      return operation;
    },
    cancelPendingRead() {
      ++revision;
    },
  };
}
