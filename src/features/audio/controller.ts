import {
  effectDuration,
  effectPriority,
  isCelebration,
  soundLoops,
  type SoundEffect,
  type SoundLoop,
} from "./catalog";
import type { SoundDriver, SoundPlayer } from "./driver.types";
import { defaultSoundPreferences, type SoundPreferences } from "./preferences";
interface Clock {
  now(): number;
  set(fn: () => void, ms: number): unknown;
  clear(id: unknown): void;
}
const clock: Clock = {
  now: Date.now,
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};
interface Cue {
  name: SoundEffect;
  id?: string;
}
/** Behind a question the music steps back, so reading stays easy. */
const ROUND_MUSIC = 0.45;
const roundRoutes = [
  "/quiz",
  "/last-chance",
  "/duel/play",
  "/live",
  "/online",
  "/meclis",
];
// One short effect voice, plus the clock and the music as steady loops of
// their own. No audio timer affects game time or state.
export class SoundController {
  private preferences = { ...defaultSoundPreferences };
  private prefsReady = false;
  private backendReady = false;
  private active = true;
  private interrupted = false;
  private unlocked: boolean;
  private disposed = false;
  private route = "";
  private seen = new Set<string>();
  private queue: Cue[] = [];
  private current: { cue: Cue; player: SoundPlayer } | null = null;
  private effectTimer: unknown = null;
  private lastUiAt = -Infinity;
  private ticking = false;
  private looping = new Set<SoundLoop>();
  constructor(
    private driver: SoundDriver,
    web = false,
    private time: Clock = clock,
  ) {
    this.unlocked = !web;
  }
  async prepare() {
    await this.driver.prepare();
    if (this.disposed) return;
    this.backendReady = true;
    this.warmQuiz();
    this.syncLoops();
  }
  configure(preferences: SoundPreferences) {
    this.preferences = { ...preferences };
    this.prefsReady = true;
    if (!preferences.effectsEnabled || preferences.effectsVolume === 0)
      this.stopEffects();
    else if (this.current)
      this.safe(() => {
        this.current!.player.volume = preferences.effectsVolume * 0.8;
      });
    this.warmQuiz();
    this.syncLoops();
  }
  suspendPreferences() {
    this.prefsReady = false;
    this.stopEffects();
    this.syncLoops();
  }
  activate() {
    if (this.disposed) return;
    this.unlocked = true;
    try {
      const resumed = this.driver.unlock();
      if (resumed) void resumed.catch(() => {});
    } catch {
      /* Unsupported audio never interrupts a gesture or game. */
    }
    this.syncLoops();
  }
  setActive(active: boolean) {
    this.active = active;
    if (!active) this.stopEffects();
    this.syncLoops();
  }
  // External native ad/consent presentation. Clear queued effects; do not
  // change foreground state or replay old effects when the interruption ends.
  setInterrupted(interrupted: boolean) {
    this.interrupted = interrupted;
    if (interrupted) this.stopEffects();
    this.syncLoops();
  }
  setRoute(route: string) {
    if (route === this.route) return;
    // Saved game rewards legitimately travel from quiz to its results page.
    const rewards =
      route === "/results"
        ? this.queue.filter((c) => isCelebration(c.name))
        : [];
    const keep =
      route === "/results" &&
      this.current &&
      isCelebration(this.current.cue.name);
    if (!keep) this.stopEffects();
    this.queue = rewards;
    this.route = route;
    this.warmQuiz();
    this.syncLoops();
    this.drain();
  }
  play(name: SoundEffect, id?: string): boolean {
    if (this.disposed) return false;
    // Consume muted/hidden events too; unmuting must never replay old rewards.
    if (id) {
      if (this.seen.has(id)) return false;
      this.seen.add(id);
      if (this.seen.size > 512)
        this.seen.delete(this.seen.values().next().value!);
    }
    if (!this.allowed()) return false;
    const priority = effectPriority(name),
      cue = { name, id };
    if (priority === 1 && this.time.now() - this.lastUiAt < 90) return false;
    if (this.current) {
      if (isCelebration(name)) {
        if (this.queue.length < 3) {
          this.queue.push(cue);
          return true;
        }
        return false;
      }
      if (priority <= effectPriority(this.current.cue.name)) return false;
      this.stopEffects();
    }
    if (priority === 1) this.lastUiAt = this.time.now();
    return this.start(cue);
  }
  /**
   * The question clock. One recorded track keeps every second equally long;
   * starting a separate sound each second left gaps whenever the phone was busy
   * or another effect was playing.
   */
  setTicking(ticking: boolean) {
    if (ticking === this.ticking) return;
    this.ticking = ticking;
    this.syncLoops();
  }
  private loopVolume(name: SoundLoop) {
    const p = this.preferences;
    if (name === "ticking") return this.ticking ? p.effectsVolume * 0.8 : 0;
    if (!p.musicEnabled) return 0;
    return (
      p.musicVolume * 0.6 * (roundRoutes.includes(this.route) ? ROUND_MUSIC : 1)
    );
  }
  private syncLoops() {
    const open =
      this.backendReady &&
      this.prefsReady &&
      this.active &&
      !this.interrupted &&
      this.unlocked &&
      !this.disposed;
    for (const name of soundLoops) {
      const volume = this.loopVolume(name),
        wanted =
          open &&
          volume > 0 &&
          (name !== "ticking" || this.preferences.effectsEnabled);
      if (!wanted && !this.looping.has(name)) continue;
      this.safe(() => {
        const player = this.driver.player(name);
        if (!wanted) {
          this.looping.delete(name);
          player.pause();
          return;
        }
        player.volume = volume;
        if (this.looping.has(name)) return;
        this.looping.add(name);
        // The clock starts on its second; the music goes on where it was.
        player.play(name === "ticking");
      });
    }
  }
  private warmQuiz() {
    if (
      !this.backendReady ||
      !this.prefsReady ||
      !this.preferences.effectsEnabled ||
      this.disposed ||
      !["/quiz", "/duel/play", "/live", "/online"].includes(this.route)
    )
      return;
    for (const name of Object.keys(effectDuration) as SoundEffect[])
      this.safe(() => {
        this.driver.player(name);
      });
  }
  private allowed() {
    return (
      this.backendReady &&
      this.prefsReady &&
      this.active &&
      !this.interrupted &&
      this.unlocked &&
      this.preferences.effectsEnabled &&
      this.preferences.effectsVolume > 0 &&
      !this.disposed
    );
  }
  private safe(fn: () => void) {
    try {
      fn();
    } catch {
      /* No audio error escapes into gameplay. */
    }
  }
  private start(cue: Cue) {
    try {
      const player = this.driver.player(cue.name);
      player.volume = this.preferences.effectsVolume * 0.8;
      player.play(true);
      this.current = { cue, player };
      this.effectTimer = this.time.set(() => {
        this.effectTimer = null;
        this.safe(() => player.pause());
        this.current = null;
        this.drain();
      }, effectDuration[cue.name] + 30);
      return true;
    } catch {
      return false;
    }
  }
  private drain() {
    if (this.current || !this.allowed()) return;
    const cue = this.queue.shift();
    if (cue && !this.start(cue)) this.drain();
  }
  private stopEffects() {
    if (this.effectTimer !== null) this.time.clear(this.effectTimer);
    this.effectTimer = null;
    if (this.current) this.safe(() => this.current!.player.pause());
    this.current = null;
    this.queue = [];
  }
  dispose() {
    this.disposed = true;
    this.stopEffects();
    this.looping.clear();
    this.safe(() => this.driver.dispose());
    this.seen.clear();
  }
}
