export interface SoundPreferences {
  version: 2;
  effectsEnabled: boolean;
  effectsVolume: number;
}
// Keep the storage key so older users retain their effect/mute choices.
const level = (value: unknown): value is number =>
  typeof value === "number" && value >= 0 && value <= 1;
export const SOUND_STORAGE_KEY = "@anla-ezberle-quiz/preferences/audio/v1";
export const defaultSoundPreferences: SoundPreferences = {
  version: 2,
  effectsEnabled: true,
  effectsVolume: 0.5,
};
export function parseSoundPreferences(raw: string | null): SoundPreferences {
  if (raw === null) return { ...defaultSoundPreferences };
  const v: unknown = JSON.parse(raw);
  if (!v || typeof v !== "object" || Array.isArray(v))
    throw Error("Invalid audio preferences");
  const p = v as Record<string, unknown>;
  if (
    ![1, 2, 3].includes(p.version as number) ||
    typeof p.effectsEnabled !== "boolean" ||
    !level(p.effectsVolume)
  )
    throw Error("Invalid audio preferences");
  // Version 3 also held the choices for music, which the game no longer has.
  return {
    version: 2,
    effectsEnabled: p.effectsEnabled,
    effectsVolume: p.effectsVolume,
  };
}
