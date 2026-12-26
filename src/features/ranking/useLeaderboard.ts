import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import { onlineMessage, onlineRequest } from "../online/client";
import { useGame } from "../../storage/GameProvider";
import type { LeaderboardResult, RankingPeriod } from "../online/types";
import { mergeRankedEntries } from "./leaderboard";
import { syncSoloRounds } from "./solo-sync";
/** The global board is a top ten; nobody without points takes a place on it. */
export const GLOBAL_PLACES = 10;
export function useLeaderboard(
  actor: string,
  scope: "global" | "friends",
  period: RankingPeriod,
) {
  const { getSnapshot } = useGame();
  const snapshot = useRef(getSnapshot);
  useEffect(() => {
    snapshot.current = getSnapshot;
  }, [getSnapshot]);
  const [value, setValue] = useState<LeaderboardResult | null>(null),
    [status, setStatus] = useState<
      "loading" | "ready" | "refreshing" | "more" | "saving" | "error"
    >("loading"),
    [error, setError] = useState("");
  const alive = useRef(true),
    lock = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const fetchList = useCallback(
    async (cursor: LeaderboardResult["nextCursor"] = null) => {
      const received = await onlineRequest<LeaderboardResult>(
        "leaderboard",
        {
          scope,
          period,
          limit: scope === "global" ? GLOBAL_PLACES : 50,
          ...(cursor ? { cursor } : {}),
        },
        actor,
      );
      const next =
        scope === "global"
          ? {
              ...received,
              entries: received.entries.filter((e) => e.xp > 0),
              nextCursor: null,
            }
          : received;
      if (alive.current) {
        setValue((old) =>
          cursor && old
            ? {
                ...next,
                entries: mergeRankedEntries(old.entries, next.entries),
              }
            : next,
        );
        setStatus("ready");
        setError("");
      }
    },
    [actor, scope, period],
  );
  const load = useCallback(
    async (cursor: LeaderboardResult["nextCursor"] = null) => {
      if (lock.current) return;
      lock.current = true;
      setStatus(cursor ? "more" : "refreshing");
      setError("");
      try {
        // The list should already count the round that was just finished.
        const local = snapshot.current();
        if (!cursor && local.owner === actor)
          await syncSoloRounds(actor, local.data.games);
        await fetchList(cursor);
      } catch (e) {
        if (alive.current) {
          setError(onlineMessage(e));
          setStatus("error");
        }
      } finally {
        lock.current = false;
      }
    },
    [actor, fetchList],
  );
  useEffect(() => {
    const foreground = AppState.addEventListener("change", (s) => {
      if (s === "active") void load();
    });
    const visible = () => {
      if (document.visibilityState === "visible") void load();
    };
    if (Platform.OS === "web")
      document.addEventListener("visibilitychange", visible);
    return () => {
      foreground.remove();
      if (Platform.OS === "web")
        document.removeEventListener("visibilitychange", visible);
    };
  }, [load]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );
  /** Everyone takes part by default; this only repairs an account left out. */
  const join = async () => {
    if (lock.current) return;
    lock.current = true;
    setStatus("saving");
    setError("");
    try {
      const saved = await onlineRequest<{ saved: boolean; optIn: boolean }>(
        "leaderboard_settings",
        { enabled: true },
        actor,
      );
      if (saved.saved !== true || saved.optIn !== true)
        throw Error("Unacknowledged participation");
      if (!alive.current) return;
      // Server-acknowledged change; hide old ranks until refreshed, never renumber locally.
      setValue((old) =>
        old
          ? {
              ...old,
              entries: [],
              nextCursor: null,
              self: { ...old.self, optIn: saved.optIn, entry: null },
            }
          : old,
      );
      await fetchList();
    } catch (e) {
      if (alive.current) {
        setError(onlineMessage(e));
        setStatus("error");
      }
    } finally {
      lock.current = false;
    }
  };
  return {
    value,
    status,
    error,
    load,
    join,
    busy: ["loading", "refreshing", "more", "saving"].includes(status),
  };
}
