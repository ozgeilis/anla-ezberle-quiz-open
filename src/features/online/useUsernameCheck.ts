import { useEffect, useState } from "react";
import { onlineRequest } from "./client";

export type UsernameState =
  "idle" | "checking" | "available" | "taken" | "error";
/** Asks the server about a new username once typing pauses. */
export function useUsernameCheck(
  actor: string | undefined,
  username: string,
  wanted: boolean,
): UsernameState {
  const [answer, setAnswer] = useState<{
    username: string;
    state: UsernameState;
  } | null>(null);
  useEffect(() => {
    if (!actor || !wanted) return;
    let alive = true;
    const settle = (state: UsernameState) => {
      if (alive) setAnswer({ username, state });
    };
    const timer = setTimeout(() => {
      onlineRequest<{ available: boolean }>(
        "username_check",
        { username },
        actor,
      )
        .then((value) => settle(value.available ? "available" : "taken"))
        .catch(() => settle("error"));
    }, 450);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [actor, username, wanted]);
  if (!wanted) return "idle";
  return answer?.username === username ? answer.state : "checking";
}
