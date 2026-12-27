import AsyncStorage from "@react-native-async-storage/async-storage";
import type { GameRecord } from "../../domain/game/engine";
import { onlineRequest } from "../online/client";
import { pendingBatches } from "./soloRounds";

export const soloSyncKey = (actor: string) =>
  `@anla-quiz-online/solo-sync/v1/${actor}`;
async function readSynced(actor: string) {
  try {
    const value: unknown = JSON.parse(
      (await AsyncStorage.getItem(soloSyncKey(actor))) ?? "[]",
    );
    return new Set(
      Array.isArray(value)
        ? value.filter((id): id is string => typeof id === "string")
        : [],
    );
  } catch {
    // Only a cache: the server never credits a round twice.
    return new Set<string>();
  }
}
let running: Promise<unknown> = Promise.resolve();
/**
 * Report finished solo rounds for the rankings. One run at a time; a failure
 * keeps the rest for the next attempt and never disturbs offline play.
 */
export function syncSoloRounds(actor: string, games: readonly GameRecord[]) {
  const run = running.then(async () => {
    const synced = await readSynced(actor);
    let sent = false;
    for (const rounds of pendingBatches(games, synced)) {
      await onlineRequest<{ synced: true }>("solo_sync", { rounds }, actor);
      sent = true;
      for (const [id] of rounds) synced.add(id);
      await AsyncStorage.setItem(
        soloSyncKey(actor),
        JSON.stringify([...synced]),
      ).catch(() => undefined);
    }
    return sent;
  });
  running = run.catch(() => undefined);
  return run.catch(() => false);
}
