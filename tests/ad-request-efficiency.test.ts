import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { InterstitialPort } from "../src/features/ads/interstitial";
import {
  createInterstitialCycle,
  INTERSTITIAL_TTL_MS,
} from "../src/features/ads/interstitialCycle";
import {
  canOfferInterstitial,
  defaultAdPreferences,
  nextRoundMayShowInterstitial,
} from "../src/features/ads/adPolicy";

type Event = Parameters<InterstitialPort["listen"]>[0];
function driver() {
  const ports: {
    emit(event: Event): void;
    loads: number;
    shows: number;
    destroys: number;
  }[] = [];
  return {
    ports,
    create(): InterstitialPort {
      const listeners = new Map<Event, Set<() => void>>();
      const entry = {
        loads: 0,
        shows: 0,
        destroys: 0,
        emit: (event: Event) => listeners.get(event)?.forEach((fn) => fn()),
      };
      ports.push(entry);
      return {
        load: () => void entry.loads++,
        show: async () => void entry.shows++,
        destroy: () => void entry.destroys++,
        listen(event, fn) {
          const set = listeners.get(event) ?? new Set();
          listeners.set(event, set);
          set.add(fn);
          return () => set.delete(fn);
        },
      };
    },
  };
}

test("iOS requests an interstitial only before a round that can show it", () => {
  for (let completed = 0; completed < 8; completed++) {
    const wants = nextRoundMayShowInterstitial("ios", true, completed);
    const shows = canOfferInterstitial({
      platform: "ios",
      roundEndPlacement: true,
      trigger: "round-complete",
      completedRounds: completed + 1,
      resultId: `r${completed + 1}`,
      saved: true,
      ready: true,
      foreground: true,
      path: "/quiz",
      playing: false,
      busy: false,
      preferences: { ...defaultAdPreferences, consumedResults: [] },
      now: 0,
      monotonicElapsedMs: Infinity,
    });
    assert.equal(wants, shows, `after ${completed} saved rounds`);
  }
  // Android round-end placement offers after every round.
  assert.equal(nextRoundMayShowInterstitial("android", true, 0), true);
  assert.equal(nextRoundMayShowInterstitial("android", false, 0), false);
  assert.equal(nextRoundMayShowInterstitial("android", false, 2), true);
});

test("the load-only gate blocks requests but never a loaded show", async () => {
  const sdk = driver();
  let wanted = true;
  const ad = createInterstitialCycle(
    sdk.create,
    () => {},
    () => true,
    () => wanted,
  );
  ad.load();
  assert.equal(sdk.ports.length, 1);
  sdk.ports[0]!.emit("loaded");
  // The round that shows this ad makes the next round ineligible.
  wanted = false;
  const shown = ad.show();
  sdk.ports[0]!.emit("opened");
  sdk.ports[0]!.emit("closed");
  assert.equal(await shown, true);
  await Promise.resolve();
  ad.load();
  assert.equal(sdk.ports.length, 1, "No request for an ineligible round");
  wanted = true;
  ad.load();
  assert.equal(sdk.ports.length, 2);
  ad.dispose();
});

test("a held creative is replaced instead of shown after it expires", async () => {
  const sdk = driver();
  let clock = 0;
  const ad = createInterstitialCycle(
    sdk.create,
    () => {},
    () => true,
    () => true,
    () => clock,
  );
  ad.load();
  sdk.ports[0]!.emit("loaded");
  clock = INTERSTITIAL_TTL_MS - 1;
  ad.load();
  assert.equal(sdk.ports.length, 1, "A fresh creative is kept");
  clock = INTERSTITIAL_TTL_MS;
  assert.equal(await ad.show(), false);
  assert.equal(sdk.ports[0]!.shows, 0);
  assert.equal(sdk.ports[0]!.destroys, 1);
  await Promise.resolve();
  assert.equal(sdk.ports.length, 1, "Expiry itself starts no request");
  ad.load();
  assert.equal(sdk.ports.length, 2, "The next safe load fetches a fresh ad");
  ad.dispose();
});

test("backgrounding no longer discards the loaded ad or re-runs consent", () => {
  const source = readFileSync("src/features/ads/AdProvider.tsx", "utf8");
  const listener = source.slice(
    source.indexOf('AppState.addEventListener("change"'),
    source.indexOf(
      "return () => {",
      source.indexOf('AppState.addEventListener("change"'),
    ),
  );
  assert.doesNotMatch(listener, /invalidate\(|refreshed\.current = false/);
  assert.match(source, /nextRoundMayShowInterstitial\(/);
});
