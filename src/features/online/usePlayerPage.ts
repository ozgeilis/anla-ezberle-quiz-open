import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { onlineMessage, onlineRequest } from "./client";
import { useInbox } from "./InboxProvider";
import { useOnlineAuth } from "./OnlineProvider";
import { recallPlayer, rememberPlayer } from "./seen-players";
import type {
  Friendship,
  LeaderboardEntry,
  LeaderboardResult,
  SocialPlayer,
} from "./types";

interface Snapshot {
  key: string;
  friendship: Friendship | null;
  error: string;
}
interface Standing {
  key: string;
  week: number | null;
  entry: LeaderboardEntry | null;
  /** The visitor's own account total, from the same answer. */
  ownXp: number;
}
/**
 * What the player may see about one other player: the friendship record, and,
 * for friends, their place on the board the two already share.
 */
export function usePlayerPage(playerId: string) {
  const { session } = useOnlineAuth(),
    inbox = useInbox();
  const actor = session?.user.is_anonymous ? undefined : session?.user.id;
  const key = `${actor}:${playerId}`;
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [standing, setStanding] = useState<Standing | null>(null);
  const [revision, setRevision] = useState(0);
  useFocusEffect(
    useCallback(() => {
      if (!actor || !inbox.ready) return;
      let alive = true;
      onlineRequest<{ friendships: Friendship[] }>("friends", {}, actor)
        .then((value) => {
          if (!alive) return;
          const friendship =
            value.friendships.find((f) => f.player?.id === playerId) ?? null;
          // The page stays readable after the friendship itself ends here.
          if (friendship?.player) rememberPlayer(friendship.player);
          setSnapshot({ key, friendship, error: "" });
        })
        .catch((e) => {
          if (alive)
            setSnapshot({ key, friendship: null, error: onlineMessage(e) });
        });
      const board = (period: "all" | "week") =>
        onlineRequest<LeaderboardResult>(
          "leaderboard",
          { scope: "friends", period, limit: 50 },
          actor,
        );
      const of = (board: LeaderboardResult, id: string) =>
        board.entries.find((e) => e.player.id === id) ?? null;
      // Extra detail only: the page is complete without it.
      Promise.all([board("all"), board("week")])
        .then(([all, week]) => {
          if (alive)
            setStanding({
              key,
              entry: of(all, playerId),
              ownXp: all.self.xp,
              week: of(week, playerId)?.xp ?? null,
            });
        })
        .catch(() => undefined);
      return () => {
        alive = false;
      };
      // `revision` asks again after an action on this page.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [actor, inbox.ready, key, playerId, revision]),
  );
  const current = snapshot?.key === key ? snapshot : null;
  const player: SocialPlayer | null =
    current?.friendship?.player ?? recallPlayer(playerId);
  return {
    actor,
    player,
    friendship: current?.friendship ?? null,
    loading: !!actor && !current,
    error: current?.error ?? "",
    standing: standing?.key === key ? standing : null,
    reload: () => setRevision((n) => n + 1),
  };
}
