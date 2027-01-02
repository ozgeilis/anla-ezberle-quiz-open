import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  planReminders,
  REMINDER_LIMIT,
  type Reminder,
} from "../src/domain/reminders/plan";
import {
  firstReminderState,
  mayAskPhone,
  parseReminderState,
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
const plan = (now: Date, played: Date[], streak = 0) =>
  planReminders({ games: played.map(round), streak, now });
const days = (list: Reminder[]) => list.map((r) => r.at.getDate());

test("a player who played today hears nothing more today", () => {
  const list = plan(at(10, 12), [at(10, 11)], 1);
  assert.deepEqual(days(list), [11, 12, 13, 15, 18, 24, 31, 9]);
  assert(list.every((r) => r.at.getHours() === 20 && !r.at.getMinutes()));
});
test("an opened but unplayed day gets its evening reminder", () => {
  const list = plan(at(10, 12), [at(9, 11)]);
  assert.equal(days(list)[0], 10);
  assert.equal(list.length, 9);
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
test("Ramadan has its own question every evening of the first week", () => {
  const from = (now: Date, streak = 0) =>
    planReminders({ games: [], streak, now });
  const list = from(new Date(2027, 1, 10, 12));
  // Tonight's question was on the open screen already.
  assert.notEqual(list[0]!.kind, "ramadan");
  assert.deepEqual(days(list), [10, 11, 12, 13, 14, 15, 16, 17, 18, 24, 3, 12]);
  assert(list.slice(1, -1).every((r) => r.kind === "ramadan"));
  assert(list.slice(1, -1).every((r) => r.at.getHours() === 21));
  // After Eid the ordinary evenings are back.
  assert.equal(list.at(-1)!.at.getHours(), 20);
  assert.notEqual(list.at(-1)!.kind, "ramadan");
  assert(list.length <= REMINDER_LIMIT);
  assert(from(new Date(2027, 2, 9, 12)).every((r) => r.kind !== "ramadan"));
  for (const language of languages)
    assert(!/[{}]/.test(reminderText(language, { kind: "ramadan" }).body));
});
test("a closed chest and a chest close by are mentioned", () => {
  const list = planReminders({
    games: [round(at(10, 11))],
    streak: 1,
    chestWaiting: true,
    now: at(10, 12),
  });
  assert.equal(list[0]!.kind, "chestReady");
  assert(list.slice(1).every((r) => r.kind !== "chestReady"));
  // Ten stages away is no news.
  assert(list.every((r) => r.kind !== "chest"));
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
test("the phone is asked twice at most, after a round or on the second visit", () => {
  assert(!mayAskPhone(firstReminderState, 0));
  assert(mayAskPhone(firstReminderState, 1));
  assert(mayAskPhone({ ...firstReminderState, visited: true }, 0));
  assert(mayAskPhone({ version: 2, asks: 1, visited: true }, 5));
  assert(!mayAskPhone({ version: 2, asks: 2, visited: true }, 50));
});
test("an unreadable note about the question starts afresh", () => {
  for (const raw of [null, "", "null", "[]", '{"version":1,"enabled":true}'])
    assert.deepEqual(parseReminderState(raw), firstReminderState);
  const saved = { version: 2, asks: 1, visited: true } as const;
  assert.deepEqual(parseReminderState(JSON.stringify(saved)), saved);
});
test("reminders are on without any setting in the game", () => {
  const provider = readFileSync(
    "src/features/reminders/ReminderProvider.tsx",
    "utf8",
  );
  assert.match(provider, /const active = access === "granted"/);
  assert.doesNotMatch(
    readFileSync("src/features/settings/SettingsScreen.tsx", "utf8"),
    /Reminder/,
  );
});
test("reminders never leave the phone", () => {
  const source = ["schedule.ts", "ReminderProvider.tsx"]
    .map((f) => readFileSync(`src/features/reminders/${f}`, "utf8"))
    .join("");
  assert.doesNotMatch(source, /fetch\(|supabase|getExpoPushToken|pushRequest/);
});
