export const REMINDER_STORAGE_KEY =
  "@anla-ezberle-quiz/preferences/reminders/v2";
/**
 * Reminders are on for everyone. The phone itself still asks once on iOS and
 * Android 13+, and its own settings are where a player switches them off.
 */
export interface ReminderState {
  version: 2;
  /** The phone's question has been shown; it is never repeated. */
  asked: boolean;
  /** Home has been open before, in an earlier run of the app. */
  visited: boolean;
}
export const firstReminderState: ReminderState = {
  version: 2,
  asked: false,
  visited: false,
};
export function parseReminderState(raw: string | null): ReminderState {
  try {
    const p = JSON.parse(raw ?? "null") as Partial<ReminderState> | null;
    if (
      p?.version === 2 &&
      typeof p.asked === "boolean" &&
      typeof p.visited === "boolean"
    )
      return { version: 2, asked: p.asked, visited: p.visited };
  } catch {
    // The phone answers from its own memory if it is asked a second time.
  }
  return firstReminderState;
}
/**
 * Right after the first finished round, or on the second visit for whoever
 * left without one: a question on the very first screen is mostly refused.
 */
export const mayAskPhone = (state: ReminderState, rounds: number) =>
  !state.asked && (rounds > 0 || state.visited);
