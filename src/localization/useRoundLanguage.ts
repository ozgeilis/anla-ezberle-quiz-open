import { useState } from "react";
import type { Language } from "./language";
/** View-only binding. An active round keeps its language; no Auth/game tree remount or persisted record changes. */
export function useRoundLanguage(
  roundId: string | undefined,
  preferred: Language,
) {
  const [binding, setBinding] = useState(() => ({
    id: roundId,
    language: preferred,
  }));
  // Conditional own-state adjustment avoids a post-render effect showing the previous round's language.
  // https://react.dev/reference/react/useState#storing-information-from-previous-renders
  if (binding.id !== roundId) setBinding({ id: roundId, language: preferred });
  return !roundId || binding.id !== roundId ? preferred : binding.language;
}
