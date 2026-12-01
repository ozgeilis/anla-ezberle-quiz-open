/**
 * Presentation-only guards for the profile identity card. Stored names and
 * usernames are never rewritten; this only decides what is safe to show.
 */
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const UUID =
  /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;
const PLACEHOLDER =
  /^(undefined|null|nan|none|auto[\s_-]*oyuncu\d*|auto[\s_-]*player\d*)$/i;
/** The local default written by emptyData(); localised at display time. */
export const DEFAULT_LOCAL_NAME = "Oyuncu";

function unsafe(value: string) {
  return EMAIL.test(value) || UUID.test(value) || PLACEHOLDER.test(value);
}

/** A human display name, or the localised generic name when unsafe/empty. */
export function visibleDisplayName(
  name: string | null | undefined,
  fallback: string,
) {
  const value = typeof name === "string" ? name.trim().normalize("NFC") : "";
  if (!value || unsafe(value) || value === DEFAULT_LOCAL_NAME) return fallback;
  return value;
}

/** A user-chosen handle as "@handle", or null when absent or not human. */
export function visibleHandle(username: string | null | undefined) {
  const value = typeof username === "string" ? username.trim() : "";
  if (!value || unsafe(value) || value.startsWith("@")) return null;
  return `@${value}`;
}
