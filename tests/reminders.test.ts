import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  planReminders,
  REMINDER_LIMIT,
  type Reminder,
} from "../src/domain/reminders/plan";
import {
  answered,
  defaultReminderPreferences,
  mayAskForReminders,
  parseReminderPreferences,
} from "../src/domain/reminders/preferences";
import type { GameRecord } from "../src/domain/game/engine";
import { languages } from "../src/localization/language";
import { reminderText } from "../src/localization/reminder-presentation";

const at = (day: number, hour: number, minute = 0) =>
  new Date(2026, 11, day, hour, minute);
const round = (time: Date) =>
  ({
    completedAt: time.getTime(),
    answers: [],
    questionIds: [],
  }) as unknown as GameRecord;
const plan = (now: Date, played: Date[], streak = 0, hour: 9 | 13 | 20 = 20) =>
  planReminders({ games: played.map(round), streak, hour, now });
const days = (list: Reminder[]) => list.map((r) => r.at.getDate());

test("a player who played today hears nothing more today", () => {
  const list = plan(at(10, 12), [at(10, 11)], 1);
  assert.deepEqual(days(list), [11, 12, 13, 15, 18, 24]);
  assert(list.every((r) => r.at.getHours() === 20 && !r.at.getMinutes()));
});
test("an opened but unplayed day gets its evening reminder", () => {
  const list = plan(at(10, 12), [at(9, 11)]);
  assert.equal(days(list)[0], 10);
  assert.equal(list.length, REMINDER_LIMIT);
});
test("no reminder follows shortly after the app was closed", () => {
  assert.equal(days(plan(at(10, 19), []))[0], 11);
  assert.equal(days(plan(at(10, 23), []))[0], 11);
});
test("only the day that would break it mentions the streak", () => {
  const played = plan(at(10, 12), [at(10, 11)], 4);
  assert.deepEqual(
    { ...played[0], at: undefined },
    { kind: "streak", days: 4, at: undefined },
  );
  assert(played.slice(1).every((r) => r.kind !== "streak"));
  // Yesterday's streak can still be kept today, but not after tonight.
  assert.equal(plan(at(10, 12), [at(9, 11)], 3)[0]!.kind, "streak");
  assert(plan(at(10, 21), [at(9, 11)], 3).every((r) => r.kind !== "streak"));
  assert.equal(plan(at(10, 12), [at(10, 11)], 1)[0]!.kind, "quests");
});
test("neighbouring reminders never repeat the same words", () => {
  for (const language of languages) {
    const texts = plan(at(10, 12), [at(10, 11)], 5).map((r) =>
      reminderText(language, r),
    );
    for (const [i, text] of texts.entries()) {
      assert(!/[{}]/.test(text.title + text.body), text.title);
      // Longer titles are cut on a locked phone.
      assert(text.title.length <= 45 && text.body.length <= 80, text.title);
      if (i) assert.notEqual(text.title, texts[i - 1]!.title);
    }
  }
});
test("the question is asked twice at most, a week apart", () => {
  const day = 86_400_000;
  let p = defaultReminderPreferences;
  assert(mayAskForReminders(p, day));
  p = answered(p, false, day);
  assert(!mayAskForReminders(p, 7 * day));
  assert(mayAskForReminders(p, 8 * day));
  p = answered(p, false, 8 * day);
  assert(!mayAskForReminders(p, 100 * day));
  assert(
    !mayAskForReminders(answered(defaultReminderPreferences, true, 0), day),
  );
});
test("reminders stay off until the player says yes", () => {
  assert.equal(parseReminderPreferences(null).enabled, false);
  for (const raw of ["", "null", "[]", '{"version":1,"enabled":true,"hour":3}'])
    assert.equal(parseReminderPreferences(raw).enabled, false);
  const saved = { ...answered(defaultReminderPreferences, true, 5), hour: 9 };
  assert.deepEqual(parseReminderPreferences(JSON.stringify(saved)), saved);
});
test("reminders never leave the phone", () => {
  const source = ["schedule.ts", "ReminderProvider.tsx"]
    .map((f) => readFileSync(`src/features/reminders/${f}`, "utf8"))
    .join("");
  assert.doesNotMatch(source, /fetch\(|supabase|getExpoPushToken|pushRequest/);
});
