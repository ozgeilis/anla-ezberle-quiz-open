import { useEffect } from "react";
import { useAds } from "../ads/AdProvider";
import { useReminders } from "./ReminderProvider";

/** A calm moment, clear of the advertising consent questions. */
const PAUSE_MS = 1500;
/** Lets a screen bring up the phone's own notification question, once. */
export function NotificationPermission() {
  const { wanted, ask } = useReminders(),
    { busy } = useAds();
  useEffect(() => {
    if (!wanted || busy) return;
    const timer = setTimeout(() => void ask(), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [wanted, busy, ask]);
  return null;
}
