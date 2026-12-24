import { emptyData, parseData, STORAGE_KEY, type StoredData } from "./schema";

/**
 * Solo progress lives on the phone, but it belongs to one account.
 *
 * The first save on a phone keeps its historical key and is only labelled with
 * the account that owns it; every other account gets a key of its own. Nothing
 * is ever copied, moved or deleted, so no failure here can lose progress.
 */
export const OWNERS_KEY = "@anla-ezberle-quiz/progress-owners/v1";
const SYNC_PREFIX = "@anla-quiz-online/solo-sync/v1/";
export interface Owners {
  version: 1;
  /** Whose progress is open. Signing out keeps it; another account changes it. */
  active: string | null;
  /** Who owns the historical save; null until an account claims it. */
  first: string | null;
}
export interface OwnerStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  getAllKeys(): Promise<readonly string[]>;
}
export interface OpenProgress {
  owner: string | null;
  key: string;
  data: StoredData;
}
/** The unlabelled rounds, which are not necessarily the ones on screen. */
export interface OwnerQuestion {
  ask: string;
  games: StoredData["games"];
}
const accountId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f0-9-]{36}$/i.test(value);
const ownKey = (actor: string) => `${STORAGE_KEY}/${actor}`;
const keyOf = (owners: Owners) =>
  owners.active === null || owners.active === owners.first
    ? STORAGE_KEY
    : ownKey(owners.active);

async function readOwners(storage: OwnerStorage): Promise<Owners> {
  const raw = await storage.getItem(OWNERS_KEY);
  if (raw === null) return { version: 1, active: null, first: null };
  const value = JSON.parse(raw) as Partial<Owners> | null;
  if (
    value?.version !== 1 ||
    !(value.active === null || accountId(value.active)) ||
    !(value.first === null || accountId(value.first))
  )
    throw new Error("Kayıt sahibi okunamadı.");
  return { version: 1, active: value.active, first: value.first };
}
/** The progress to show at launch, before the session has been read. */
export async function openLast(storage: OwnerStorage): Promise<OpenProgress> {
  const owners = await readOwners(storage),
    key = keyOf(owners);
  return {
    owner: owners.active,
    key,
    data: parseData(await storage.getItem(key)),
  };
}
/** Another account has already used this phone, so ownership is not obvious. */
const usedByAnother = (keys: readonly string[], actor: string) =>
  keys.some(
    (key) =>
      (key.startsWith(SYNC_PREFIX) && key !== SYNC_PREFIX + actor) ||
      (key.startsWith(`${STORAGE_KEY}/`) && key !== ownKey(actor)),
  );
/**
 * Open the signed-in account's own progress. Returns a question when the phone
 * holds unlabelled progress that may be another account's; `claim` answers it.
 */
export async function openFor(
  storage: OwnerStorage,
  actor: string,
  claim?: boolean,
): Promise<OpenProgress | OwnerQuestion> {
  if (!accountId(actor)) throw new Error("Geçersiz hesap kimliği.");
  const owners = await readOwners(storage);
  const save = async (next: Owners) =>
    storage.setItem(OWNERS_KEY, JSON.stringify(next));
  if (owners.active === actor) return openLast(storage);
  const own = await storage.getItem(ownKey(actor));
  if (own === null && owners.first === null) {
    const data = parseData(await storage.getItem(STORAGE_KEY));
    const obvious =
      !data.games.length || !usedByAnother(await storage.getAllKeys(), actor);
    if (claim ?? obvious) {
      await save({ version: 1, active: actor, first: actor });
      return { owner: actor, key: STORAGE_KEY, data };
    }
    if (claim === undefined) return { ask: actor, games: data.games };
  }
  const next: Owners = { ...owners, active: actor },
    key = keyOf(next);
  let raw = await storage.getItem(key);
  if (raw === null) {
    // A new account keeps the phone's look, never the other player's identity.
    const previous = await openLast(storage).catch(() => null);
    const fresh = emptyData();
    if (previous) {
      fresh.profile.theme = previous.data.profile.theme;
      fresh.profile.reduceMotion = previous.data.profile.reduceMotion;
    }
    raw = JSON.stringify(fresh);
    await storage.setItem(key, raw);
  }
  const data = parseData(raw);
  await save(next);
  return { owner: actor, key, data };
}
