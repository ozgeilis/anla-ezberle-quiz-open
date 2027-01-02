import type { ReminderMessage } from "../domain/reminders/plan";
import { QUEST_BONUS_XP } from "../domain/scoring/quests";
import type { Language } from "./language";
import { translate } from "./messages";

/** What the phone shows; the wording is fixed when the reminder is planned. */
export function reminderText(language: Language, message: ReminderMessage) {
  const values = {
    xp: QUEST_BONUS_XP,
    ...(message.kind === "streak"
      ? { days: message.days, next: message.days + 1 }
      : {}),
    ...(message.kind === "stage" ? { stage: message.stage } : {}),
    ...(message.kind === "chest" ? { left: message.left } : {}),
    ...(message.kind === "game"
      ? { game: translate(language, `activity.${message.activity}`) }
      : {}),
  };
  return {
    title: translate(language, `reminders.${message.kind}.title`, values),
    body: translate(language, `reminders.${message.kind}.body`, values),
  };
}
