import { useEffect, useEffectEvent } from "react";
import { AppState } from "react-native";
import { useGame } from "../../storage/GameProvider";
import { useOnlineAuth } from "../online/OnlineProvider";
import { syncSoloRounds } from "./soloSync";
/** Signed-in players only; a guest's rounds stay on the phone. */
export function SoloSync() {
  const { data, ready } = useGame(),
    actor = useOnlineAuth().session?.user.id;
  const sync = useEffectEvent(() => {
    if (ready && actor && data.games.length)
      void syncSoloRounds(actor, data.games);
  });
  useEffect(() => {
    sync();
  }, [actor, ready, data.games]);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") sync();
    });
    return () => listener.remove();
  }, []);
  return null;
}
