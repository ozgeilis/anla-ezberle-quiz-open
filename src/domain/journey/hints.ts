import type { ActivityQuestion, LetterPuzzle } from "./activities";
/** A hint is a helping hand, not a way through the whole round. */
export const HINTS_PER_ROUND = 2;
const LETTERS = 2;
/** The two wrong options a hint takes away; always the same two. */
export function removedOptions(q: ActivityQuestion): number[] {
  const wrong = q.options.flatMap((_, i) => (i === q.correct ? [] : [i]));
  if (wrong.length < 3) return [];
  const seed = [...q.id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  const stays = seed % wrong.length;
  return wrong.filter((_, i) => i !== stays);
}
/**
 * The tiles a hint puts in place: what was already right and two more letters.
 * The last letter always stays for the player.
 */
export function givenTiles(
  { answer, tiles }: Pick<LetterPuzzle, "answer" | "tiles">,
  picked: readonly number[],
): number[] {
  const letters = answer.slice(1);
  let right = 0;
  while (right < picked.length && tiles[picked[right]!] === letters[right])
    right++;
  const given = picked.slice(0, right);
  const upTo = Math.min(right + LETTERS, letters.length - 1);
  for (let at = right; at < upTo; at++)
    given.push(
      tiles.findIndex((tile, i) => tile === letters[at] && !given.includes(i)),
    );
  return given;
}
