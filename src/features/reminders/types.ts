export type ReminderAccess = "granted" | "undetermined" | "denied";
export interface ReminderText {
  at: Date;
  title: string;
  body: string;
}
