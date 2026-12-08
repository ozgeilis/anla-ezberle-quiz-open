import type { Language } from "../../localization/language";
export const childTopics = [
  "belief",
  "prayer",
  "cleanliness",
  "fasting",
  "worship",
  "prophet",
  "prophets",
  "manners",
  "quran",
  "daily",
] as const;
export type ChildTopic = (typeof childTopics)[number];
export interface ChildText {
  question: string;
  options: readonly [string, string, string, string];
  explanation: string;
}
export interface ChildQuestion {
  id: string;
  topic: ChildTopic;
  /** The same option IDs o1..o4 and answer index in TR and EN. */
  optionIds: readonly ["o1", "o2", "o3", "o4"];
  correctOptionId: "o1" | "o2" | "o3" | "o4";
  correct: 0 | 1 | 2 | 3;
  text: Record<Language, ChildText>;
  sources: readonly { url: string; locator: string }[];
  review: {
    source: "compared" | "pending";
    translation: "compared" | "pending";
    age: "reviewed" | "pending";
    independentExpert: false;
  };
}
export function childQuestionPlayable(q: ChildQuestion) {
  return (
    q.review.source === "compared" &&
    q.review.translation === "compared" &&
    q.review.age === "reviewed"
  );
}
