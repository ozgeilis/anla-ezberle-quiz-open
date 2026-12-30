/** What is counted: that something happened, never an answer or a score. */
export type CountedEvent =
  | "round_started"
  | "round_finished"
  | "first_round_finished"
  | "reminder_opened";
const MOST_WAITING = 20;
/**
 * Holds what happens before the privacy answer is known, for example the tap
 * on a reminder that opened the app. A refusal throws it away.
 */
export function createCountGate(send: (event: CountedEvent) => void) {
  let allowed: boolean | null = null;
  let waiting: CountedEvent[] = [];
  return {
    count(event: CountedEvent) {
      if (allowed) send(event);
      else if (allowed === null && waiting.length < MOST_WAITING)
        waiting.push(event);
    },
    decide(answer: boolean) {
      allowed = answer;
      const held = waiting;
      waiting = [];
      if (answer) held.forEach(send);
    },
  };
}
