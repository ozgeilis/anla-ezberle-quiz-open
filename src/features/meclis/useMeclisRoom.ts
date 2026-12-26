import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { isNewer, type MeclisRoom } from "../../domain/meclis/model";
import { onlineClient } from "../online/client";
import { subscribeRealtime } from "../online/realtimeSubscription";
import { errorCode, meclisRequest } from "./api";
import type { Seat } from "./seat";
/** Realtime tells us sooner; asking keeps the game going without it. */
const POLL_LIVE_MS = 6_000,
  POLL_ALONE_MS = 1_500;
/** Phones step forward a moment apart instead of all in one instant. */
const HOST_LEAD_MS = 60,
  SPREAD_MS = 450;
const over = (room: MeclisRoom | null) => room?.phase === "closed";
/** Follows one room: the server decides everything, this only keeps up. */
export function useMeclisRoom(seat: Seat, first: MeclisRoom | null) {
  const [room, setRoom] = useState<MeclisRoom | null>(first),
    [now, setNow] = useState(() =>
      first ? Date.parse(first.serverNow) : Date.now(),
    ),
    [error, setError] = useState(""),
    [offline, setOffline] = useState(false),
    [pending, setPending] = useState<{
      position: number;
      choice: number;
    } | null>(null);
  const latest = useRef(room),
    offset = useRef<number | null>(null),
    live = useRef(false),
    reading = useRef(false),
    again = useRef(false),
    alive = useRef(true);
  const { roomId, token, hostKey } = seat;
  const accept = useCallback((next: MeclisRoom) => {
    if (!alive.current || !isNewer(next, latest.current)) return;
    // The reply that travelled fastest gives the truest server clock.
    const measured = Date.parse(next.serverNow) - performance.now();
    offset.current = Math.max(offset.current ?? -Infinity, measured);
    latest.current = next;
    setRoom(next);
    setNow(performance.now() + offset.current);
    setOffline(false);
  }, []);
  const refresh = useCallback(async () => {
    if (reading.current) {
      again.current = true;
      return;
    }
    reading.current = true;
    try {
      do {
        again.current = false;
        accept(await meclisRequest("get", { roomId, token, hostKey }));
      } while (again.current && alive.current);
    } catch (e) {
      if (!alive.current) return;
      const code = errorCode(e);
      if (code === "NETWORK") setOffline(true);
      else setError(code);
    } finally {
      reading.current = false;
    }
  }, [accept, hostKey, roomId, token]);
  useEffect(() => {
    alive.current = true;
    const start = setTimeout(() => void refresh(), 0);
    const app = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      alive.current = false;
      clearTimeout(start);
      app.remove();
    };
  }, [refresh]);
  const finished = over(room) || !!error;
  useEffect(() => {
    if (finished) return;
    const client = onlineClient();
    if (!client) return;
    const stop = subscribeRealtime(
      client,
      `meclis:${roomId}`,
      { config: { private: false } },
      (channel) => {
        channel
          .on("broadcast", { event: "changed" }, () => void refresh())
          .on("broadcast", { event: "answered" }, ({ payload }) => {
            const current = latest.current;
            // Only a count for the screen; the questions never travel here.
            if (
              !alive.current ||
              !current ||
              payload?.position !== current.position ||
              !Number.isInteger(payload.answered) ||
              payload.answered <= current.answered ||
              payload.answered > current.playerCount
            )
              return;
            latest.current = { ...current, answered: payload.answered };
            setRoom(latest.current);
          })
          .subscribe((status) => {
            live.current = status === "SUBSCRIBED";
            if (live.current && alive.current) void refresh();
          });
      },
      () => {
        live.current = false;
      },
    );
    return () => {
      live.current = false;
      stop();
    };
  }, [roomId, refresh, finished]);
  useEffect(() => {
    if (finished) return;
    let asked = performance.now();
    const timer = setInterval(() => {
      if (AppState.currentState !== "active") return;
      const wait = live.current ? POLL_LIVE_MS : POLL_ALONE_MS;
      if (performance.now() - asked < wait) return;
      asked = performance.now();
      void refresh();
    }, 500);
    return () => clearInterval(timer);
  }, [refresh, finished]);
  // The server moves on when somebody looks, so look right when time is up.
  const ends = room?.phaseEnds ?? null,
    isHost = seat.host;
  useEffect(() => {
    if (!ends || finished) return;
    const wait = Date.parse(ends) - (performance.now() + (offset.current ?? 0));
    const timer = setTimeout(
      () => void refresh(),
      Math.max(0, wait) +
        HOST_LEAD_MS +
        (isHost ? 0 : 150 + Math.random() * SPREAD_MS),
    );
    return () => clearTimeout(timer);
  }, [ends, finished, isHost, refresh]);
  const ticking = room?.phase === "ready" || room?.phase === "answer";
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(
      () => setNow(performance.now() + (offset.current ?? 0)),
      100,
    );
    return () => clearInterval(timer);
  }, [ticking]);
  /** Runs a command and shows its result; the error code comes back. */
  const run = useCallback(
    async (request: () => Promise<MeclisRoom>): Promise<string | null> => {
      try {
        accept(await request());
        return null;
      } catch (e) {
        void refresh();
        return errorCode(e);
      }
    },
    [accept, refresh],
  );
  const answer = useCallback(
    async (choice: number) => {
      const current = latest.current;
      if (
        !token ||
        current?.phase !== "answer" ||
        current.me?.choice !== null ||
        pending?.position === current.position
      )
        return;
      const { position, deadline } = current;
      // Shown at once and sent until it arrives or the question is over.
      setPending({ position, choice });
      for (;;) {
        try {
          accept(
            await meclisRequest("answer", {
              roomId,
              token,
              hostKey,
              position,
              choice,
            }),
          );
          return;
        } catch (e) {
          const late =
            performance.now() + (offset.current ?? 0) >
            Date.parse(deadline ?? "") + 500;
          if (errorCode(e) !== "NETWORK" || late || !alive.current) {
            void refresh();
            return;
          }
          setOffline(true);
          await new Promise((resolve) => setTimeout(resolve, 400));
        }
      }
    },
    [accept, hostKey, pending, refresh, roomId, token],
  );
  const choice =
    room?.me?.choice ??
    (pending && pending.position === room?.position ? pending.choice : null);
  return { room, now, error, offline, choice, run, answer, refresh };
}
export type MeclisLive = ReturnType<typeof useMeclisRoom>;
