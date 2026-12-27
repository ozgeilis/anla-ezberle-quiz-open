import type { SocialPlayer } from "./types";
/** Players just listed on screen, so their page opens without a blank wait. */
const seen = new Map<string, SocialPlayer>();
export function rememberPlayer(player: SocialPlayer) {
  seen.delete(player.id);
  seen.set(player.id, player);
  if (seen.size > 50) seen.delete(seen.keys().next().value!);
}
export const recallPlayer = (id: string) => seen.get(id) ?? null;
