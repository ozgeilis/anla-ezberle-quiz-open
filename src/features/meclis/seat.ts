import AsyncStorage from "@react-native-async-storage/async-storage";
import { getRandomBytesAsync } from "expo-crypto";
/** This phone's place in a room. It survives a closed app, never an account. */
export interface Seat {
  roomId: string;
  code: string;
  /** Missing on a screen that only shows the game. */
  token?: string;
  host: boolean;
  /** Proves a host who has no account. */
  hostKey?: string;
}
/** What every request about this room says about the phone. */
export const seatProof = ({ roomId, token, hostKey }: Seat) => ({
  roomId,
  token,
  hostKey,
});
const SEAT = "@anla-ezberle-quiz/meclis/seat/v1";
const NAME = "@anla-ezberle-quiz/meclis/name/v1";
const HOST_KEY = "@anla-ezberle-quiz/meclis/host-key/v1";
const RECENT = "@anla-ezberle-quiz/meclis/recent/v1";
async function read<T>(
  key: string,
  valid: (value: unknown) => value is T,
): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    const value: unknown = raw ? JSON.parse(raw) : null;
    return valid(value) ? value : null;
  } catch {
    return null;
  }
}
// Losing any of these only means typing the code or the name again.
const write = (key: string, value: unknown) =>
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => undefined);
export const newToken = async () =>
  Array.from(await getRandomBytesAsync(32), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
const isSecret = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
/** One key per phone, so a new room closes the previous one of this host. */
export async function loadHostKey() {
  const saved = await read(HOST_KEY, isSecret);
  if (saved) return saved;
  const key = await newToken();
  await write(HOST_KEY, key);
  return key;
}
const isSeat = (v: unknown): v is Seat =>
  !!v &&
  typeof v === "object" &&
  "roomId" in v &&
  typeof v.roomId === "string" &&
  "code" in v &&
  typeof v.code === "string" &&
  "host" in v &&
  typeof v.host === "boolean" &&
  (!("token" in v) || isSecret(v.token)) &&
  (!("hostKey" in v) || isSecret(v.hostKey));
export const loadSeat = () => read(SEAT, isSeat);
export const saveSeat = (seat: Seat) => write(SEAT, seat);
export const clearSeat = () =>
  AsyncStorage.removeItem(SEAT).catch(() => undefined);
export interface GuestName {
  name: string;
  avatar: number;
}
export const loadName = () =>
  read(
    NAME,
    (v): v is GuestName =>
      !!v &&
      typeof v === "object" &&
      "name" in v &&
      typeof v.name === "string" &&
      "avatar" in v &&
      Number.isInteger(v.avatar),
  );
export const saveName = (value: GuestName) => write(NAME, value);
export const loadRecent = async () =>
  (await read(
    RECENT,
    (v): v is string[] =>
      Array.isArray(v) && v.every((id) => typeof id === "string"),
  )) ?? [];
/** Enough to keep a family from meeting the same questions every evening. */
export const saveRecent = async (ids: readonly string[]) =>
  write(RECENT, [...ids, ...(await loadRecent())].slice(0, 200));
