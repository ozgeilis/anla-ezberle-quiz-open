import { useEffect, useRef } from "react";
import { useGame } from "../../storage/GameProvider";
import { countEvent } from "./measurement";

/** Counts begun and finished rounds, to see where new players stop. */
export function RoundCounter() {
  const { session, result, getSnapshot } = useGame();
  const begun = useRef<string | null>(null),
    ended = useRef<string | null>(null);
  const sessionId = session?.id,
    resultId = result?.id;
  useEffect(() => {
    if (!sessionId || begun.current === sessionId) return;
    begun.current = sessionId;
    countEvent("round_started");
  }, [sessionId]);
  useEffect(() => {
    if (!resultId || ended.current === resultId) return;
    ended.current = resultId;
    countEvent("round_finished");
    if (getSnapshot().data.games.every((game) => game.id === resultId))
      countEvent("first_round_finished");
  }, [resultId, getSnapshot]);
  return null;
}
