/** Outfit lacks several scholarly transliteration glyphs; Jakarta covers them.
 * Use the body family for such display strings instead of OS glyph fallback. */
export function needsBodyGlyphs(value: unknown): boolean {
  return (
    typeof value === "string" && /[\u02be\u02bf\u1e00-\u1eff]/u.test(value)
  );
}
