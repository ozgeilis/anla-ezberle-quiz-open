export interface SoundPreferences {
  version: 3;
  effectsEnabled: boolean;
  effectsVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
}
// Keep the storage key so older users retain their effect/mute choices.
const level = (value: unknown): value is number =>
  typeof value === "number" && value >= 0 && value <= 1;
export const SOUND_STORAGE_KEY = "@anla-ezberle-quiz/preferences/audio/v1";
export const defaultSoundPreferences: SoundPreferences = {
  version: 3,
  effectsEnabled: true,
  effectsVolume: 0.5,
  musicEnabled: true,
  musicVolume: 0.4,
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
    !level(p.effectsVolume) ||
    (p.version === 3 &&
      (typeof p.musicEnabled !== "boolean" || !level(p.musicVolume)))
  )
    throw Error("Invalid audio preferences");
  // Whoever had silenced the game before there was music stays in silence.
  const quiet = !p.effectsEnabled || p.effectsVolume === 0;
  return {
    version: 3,
    effectsEnabled: p.effectsEnabled,
    effectsVolume: p.effectsVolume,
    ...(p.version === 3
      ? {
          musicEnabled: p.musicEnabled as boolean,
          musicVolume: p.musicVolume as number,
        }
      : {
          musicEnabled: !quiet,
          musicVolume: defaultSoundPreferences.musicVolume,
        }),
  };
}
