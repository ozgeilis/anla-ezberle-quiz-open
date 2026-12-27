import { useRef, useState } from "react";
import { onlineMessage, onlineRequest } from "./client";

export type FriendOperation = "friend_send" | "friend_accept" | "friend_remove";
const notices: Record<FriendOperation, string> = {
  friend_send: "Arkadaşlık isteği gönderildi.",
  friend_accept: "Arkadaşlık isteği kabul edildi.",
  friend_remove: "Arkadaşlık kaydı kaldırıldı.",
};
/** One friendship change at a time; texts pass through presentSocialText. */
export function useFriendAction(actor: string | undefined, onDone: () => void) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const lock = useRef(false);
  const run = async (operation: FriendOperation, body: object) => {
    if (!actor || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await onlineRequest(operation, body, actor);
      setNotice(notices[operation]);
      onDone();
    } catch (e) {
      setError(onlineMessage(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return { busy, notice, error, run };
}
