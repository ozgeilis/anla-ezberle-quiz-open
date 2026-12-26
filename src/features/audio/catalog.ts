export const effectDuration = {
  tick: 120,
  tap: 80,
  select: 140,
  correct: 460,
  wrong: 320,
  next: 160,
  timeout: 440,
  completed: 1100,
  perfect: 1550,
  badge: 750,
  levelUp: 1150,
} as const;
export type SoundEffect = keyof typeof effectDuration;
/** Long tracks with a voice of their own, beside the one effect voice. */
export const soundLoops = ["ticking", "ney"] as const;
export type SoundLoop = (typeof soundLoops)[number];
export type SoundName = SoundEffect | SoundLoop;
export const isLoop = (name: SoundName): name is SoundLoop =>
  (soundLoops as readonly string[]).includes(name);
export const isCelebration = (name: SoundEffect) =>
  ["completed", "perfect", "badge", "levelUp"].includes(name);
export const effectPriority = (name: SoundEffect) =>
  isCelebration(name)
    ? 3
    : ["correct", "wrong", "timeout"].includes(name)
      ? 2
      : 1;
