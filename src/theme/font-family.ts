/** Figtree lacks several scholarly transliteration glyphs; Jakarta covers them.
 * Switch the whole string rather than mixing in OS fallback glyphs. */
export function needsBodyGlyphs(value: unknown): boolean {
  return (
    typeof value === "string" && /[\u02be\u02bf\u1e00-\u1eff]/u.test(value)
  );
}
