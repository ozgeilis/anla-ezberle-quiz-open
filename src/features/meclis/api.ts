import { onlineClient } from "../online/client";
import type {
  MeclisQuestion,
  MeclisRoom,
  MeclisSettings,
  OwnQuiz,
} from "../../domain/meclis/model";
interface Player {
  token: string;
  name: string;
  avatar: number;
  team?: number;
}
interface InRoom {
  roomId: string;
  token?: string;
  hostKey?: string;
}
/** Every request the room understands, with its reply. */
interface Operations {
  peek: [{ code: string }, MeclisRoom];
  join: [{ code: string; hostKey?: string } & Player, MeclisRoom];
  get: [InRoom, MeclisRoom];
  answer: [InRoom & { position: number; choice: number }, MeclisRoom];
  team: [InRoom & { team: number }, MeclisRoom];
  leave: [InRoom, MeclisRoom];
  report: [InRoom, MeclisRoom];
  create: [
    { requestId: string; hostKey?: string } & MeclisSettings,
    MeclisRoom,
  ];
  restart: [InRoom & MeclisSettings, MeclisRoom];
  start: [InRoom, MeclisRoom];
  next: [InRoom & { phase: string; position: number }, MeclisRoom];
  remove: [InRoom & { playerId: string }, MeclisRoom];
  close: [InRoom, MeclisRoom];
  quiz_list: [object, { quizzes: OwnQuiz[] }];
  quiz_save: [
    { id: string; title: string; questions: MeclisQuestion[] },
    { saved: boolean },
  ];
  quiz_delete: [{ id: string }, { deleted: boolean }];
}
export type MeclisOperation = keyof Operations;
export class MeclisError extends Error {
  constructor(public readonly code: string) {
    super(code);
  }
}
const TIMEOUT_MS = 8_000;
/**
 * One database function answers everything. A guest calls it without a session:
 * the random secret of the phone is what proves who is playing.
 */
export async function meclisRequest<T extends MeclisOperation>(
  operation: T,
  body: Operations[T][0],
): Promise<Operations[T][1]> {
  const client = onlineClient();
  if (!client) throw new MeclisError("NOT_CONFIGURED");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const { data, error } = await client
      .rpc("meclis_command", { operation, body })
      .abortSignal(controller.signal);
    if (error)
      // A database that does not know the function has not been updated yet.
      throw new MeclisError(
        error.code === "PGRST202" ? "MECLIS_NOT_READY" : "NETWORK",
      );
    if (data && typeof data === "object" && "error" in data)
      throw new MeclisError(String(data.error));
    if (!data || typeof data !== "object") throw new MeclisError("NETWORK");
    return data as Operations[T][1];
  } catch (error) {
    throw error instanceof MeclisError ? error : new MeclisError("NETWORK");
  } finally {
    clearTimeout(timer);
  }
}
export const errorCode = (error: unknown) =>
  error instanceof MeclisError ? error.code : "NETWORK";
