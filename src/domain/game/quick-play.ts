import { getLevelFromXp } from "../scoring/levels";

export interface QuickPlayMix {
  /** Short, well-known questions, kept beside the large bank. */
  readonly everyday: number;
  readonly easy: number;
  readonly medium: number;
  readonly hard: number;
}
// Uses the existing XP thresholds; there is no separate saved progression.
// Owner decision, 27 Dec 2026: half of every round stays everyday, however
// high the level, and at most one question is hard. Unknown XP starts easy.
export function quickPlayMix(totalXp: number): QuickPlayMix {
  const level = getLevelFromXp(totalXp);
  const everyday = Math.max(5, 7 - Math.floor((level - 1) / 4));
  const medium = Math.min(3, Math.floor((level - 1) / 3));
  const hard = level >= 20 ? 1 : 0;
  return { everyday, medium, hard, easy: 10 - everyday - medium - hard };
}
