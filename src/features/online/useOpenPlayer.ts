import { useRouter } from "expo-router";
import { useCallback } from "react";
import { rememberPlayer } from "./seen-players";
import type { SocialPlayer } from "./types";

/** The one way to another player's page, wherever their name is shown. */
export function useOpenPlayer() {
  const router = useRouter();
  return useCallback(
    (player: SocialPlayer, how: "push" | "replace" = "push") => {
      rememberPlayer(player);
      router[how]({
        pathname: "/online/player/[id]",
        params: { id: player.id },
      });
    },
    [router],
  );
}
