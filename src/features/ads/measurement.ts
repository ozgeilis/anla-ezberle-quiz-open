import type { CountedEvent } from "./countGate";

/** The web version measures nothing. */
export async function measureInstalls(_allowed: boolean) {}
export function countEvent(_event: CountedEvent) {}
