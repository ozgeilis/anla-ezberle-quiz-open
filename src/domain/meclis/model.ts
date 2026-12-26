import type { Language } from "../../localization/language";
/** Shapes agreed with supabase/migrations/20261226160336_bilgi_meclisi.sql. */
export type MeclisPhase =
  "lobby" | "ready" | "answer" | "reveal" | "board" | "completed" | "closed";
export interface MeclisText {
  q: string;
  /** Held back until the question has been read. */
  o?: string[];
  /** Sent only after the question closed. */
  e?: string;
}
export type MeclisTexts = Partial<Record<Language, MeclisText>>;
/** One question as the host sends it. */
export interface MeclisQuestion {
  t: Partial<Record<Language, { q: string; o: string[]; e?: string }>>;
  c: number;
}
export interface MeclisPlayer {
  id: string;
  name: string;
  avatar: number;
  team: number | null;
  score: number;
  correct: number;
  streak: number;
  rank: number;
  previousRank: number | null;
}
export interface MeclisMe extends MeclisPlayer {
  lastPoints: number;
  lastBonus: number;
  choice: number | null;
}
export interface MeclisTeam {
  name: string;
  score: number;
  players: number;
}
export interface MeclisRoom {
  id: string;
  code: string;
  title: string;
  theme: string;
  custom: boolean;
  phase: MeclisPhase;
  position: number;
  count: number;
  seconds: number;
  sharedScreen: boolean;
  autoNext: boolean;
  revision: number;
  host: boolean;
  serverNow: string;
  phaseAt: string;
  phaseEnds: string | null;
  deadline: string | null;
  question: { t: MeclisTexts; c?: number } | null;
  teams: MeclisTeam[];
  playerCount: number;
  answered: number;
  choices: number[] | null;
  players: MeclisPlayer[];
  me: MeclisMe | null;
}
export interface MeclisSettings {
  title: string;
  theme: string;
  custom: boolean;
  seconds: number;
  sharedScreen: boolean;
  autoNext: boolean;
  teams: string[];
  questions: MeclisQuestion[];
}
export interface OwnQuiz {
  id: string;
  title: string;
  questions: MeclisQuestion[];
}
export const MECLIS_SECONDS = [10, 15, 20, 30] as const;
export const MECLIS_COUNTS = [5, 10, 15, 20] as const;
export const NAME_LENGTH = { min: 2, max: 16 };
export const QUESTION_LENGTH = 140;
export const OPTION_LENGTH = 60;
export const OWN_QUESTIONS = 30;
export const isMeclisCode = (value: string) => /^\d{6}$/.test(value);
/** The reader's language, else Turkish, else whatever the host wrote. */
export function meclisText(texts: MeclisTexts, language: Language): MeclisText {
  return (
    texts[language] ??
    (language === "ar" ? texts.en : undefined) ??
    texts.tr ??
    Object.values(texts)[0] ?? { q: "" }
  );
}
/** Newer server facts win; replies can overtake each other on a phone network. */
export const isNewer = (
  next: Pick<MeclisRoom, "id" | "revision" | "serverNow">,
  old: Pick<MeclisRoom, "id" | "revision" | "serverNow"> | null,
) =>
  !old ||
  old.id !== next.id ||
  next.revision > old.revision ||
  (next.revision === old.revision &&
    Date.parse(next.serverNow) >= Date.parse(old.serverNow));
/** Whole seconds a player still sees; the last one reads 1, never 0. */
export const secondsLeft = (until: string | null, now: number) =>
  until ? Math.max(0, Math.ceil((Date.parse(until) - now) / 1000)) : 0;
export const cleanName = (value: string) => value.trim().replace(/\s+/g, " ");
export const validName = (value: string) => {
  const { length } = [...cleanName(value)];
  if (/[\u0000-\u001f\u007f-\u009f<>]/.test(value)) return false;
  return length >= NAME_LENGTH.min && length <= NAME_LENGTH.max;
};
/** What still keeps a written question from being played. */
export type DraftProblem = "question" | "options" | "same" | null;
export interface QuestionDraft {
  q: string;
  options: string[];
  correct: number;
}
export function draftProblem(draft: QuestionDraft): DraftProblem {
  if (!draft.q.trim()) return "question";
  const options = draft.options.map((o) => o.trim());
  const filled = options.filter(Boolean);
  if (filled.length < 2 || !options[draft.correct]) return "options";
  return new Set(filled.map((o) => o.toLocaleLowerCase("tr"))).size ===
    filled.length
    ? null
    : "same";
}
/** Empty choices disappear, and the right one keeps pointing at its text. */
export function fromDraft(
  draft: QuestionDraft,
  language: Language,
): MeclisQuestion {
  const kept = draft.options
    .map((text, i) => ({ text: text.trim(), right: i === draft.correct }))
    .filter((o) => o.text);
  return {
    t: { [language]: { q: draft.q.trim(), o: kept.map((o) => o.text) } },
    c: kept.findIndex((o) => o.right),
  };
}
export function toDraft(question: MeclisQuestion): QuestionDraft {
  const text = Object.values(question.t)[0] ?? { q: "", o: [] };
  return {
    q: text.q,
    options: [...text.o, "", "", "", ""].slice(0, 4),
    correct: question.c,
  };
}
