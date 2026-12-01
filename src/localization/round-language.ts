import type { Language } from "./language";
/** Ephemeral presentation state only; IDs, answers and persisted progress never change. */
export function createRoundLanguages() {
  const rounds = new Map<string, Language>();
  return {
    bind(id: string, preferred: Language): Language {
      const previous = rounds.get(id);
      if (previous) return previous;
      rounds.set(id, preferred);
      return preferred;
    },
    get(id: string | undefined): Language | undefined {
      return id ? rounds.get(id) : undefined;
    },
    forget(id: string) {
      rounds.delete(id);
    },
  };
}
