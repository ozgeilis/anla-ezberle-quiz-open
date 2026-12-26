import { useEffect, useEffectEvent } from "react";
import { AppState } from "react-native";
import { useGame } from "../../storage/GameProvider";
import { useOnlineAuth } from "../online/OnlineProvider";
import { syncSoloRounds } from "./solo-sync";
/** Signed-in players only, and only the rounds that belong to that account. */
export function SoloSync() {
  const { data, owner, ready } = useGame(),
    actor = useOnlineAuth().session?.user.id;
  const sync = useEffectEvent(() => {
    if (ready && actor && owner === actor && data.games.length)
      void syncSoloRounds(actor, data.games);
  });
  useEffect(() => {
    sync();
  }, [actor, owner, ready, data.games]);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") sync();
    });
    return () => listener.remove();
  }, []);
  return null;
}
