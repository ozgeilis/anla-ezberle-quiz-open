export type TimingVersion = 1 | 2;
export const CURRENT_TIMING_VERSION = 2;
export const QUESTION_LIMIT_SECONDS = 20;
export const QUESTION_LIMIT_MS = QUESTION_LIMIT_SECONDS * 1000;
/** Four items have to be read and arranged. */
export const PUZZLE_LIMIT_MS = 45_000;
/** Version 1 remains immutable for recorded games and resumed demos. */
export const questionLimitMs = (
  version: TimingVersion | undefined,
  questionId?: string,
) =>
  version === 1
    ? 10_000
    : questionId?.startsWith("pz-")
      ? PUZZLE_LIMIT_MS
      : QUESTION_LIMIT_MS;
// Monotonic elapsed time projected onto the record's wall-clock origin. Clock
// changes, delayed callbacks and app suspension cannot grant extra answer time.
export class QuestionClock {
  private readonly origin: number;
  private readonly wallOrigin: number;
  private elapsed = 0;
  private held = false;
  private skipped = 0;
  constructor(
    readonly openedAt: number,
    private readonly monotonic = () => performance.now(),
    private readonly initialElapsed = 0,
    readonly limitMs = QUESTION_LIMIT_MS,
    monotonicOrigin?: number,
    private readonly wallClock = () => Date.now(),
  ) {
    this.origin = monotonicOrigin ?? monotonic();
    this.wallOrigin = wallClock() - Math.max(0, monotonic() - this.origin);
  }
  private total() {
    return (
      this.initialElapsed +
      Math.max(
        0,
        this.monotonic() - this.origin,
        this.wallClock() - this.wallOrigin,
      )
    );
  }
  now() {
    if (!this.held)
      this.elapsed = Math.max(this.elapsed, this.total() - this.skipped);
    return this.openedAt + this.elapsed;
  }
  /** Only while an ad covers the question; the time left is kept exactly. */
  hold() {
    this.now();
    this.held = true;
  }
  release() {
    if (!this.held) return;
    this.held = false;
    this.skipped = this.total() - this.elapsed;
  }
  remaining() {
    return Math.max(0, this.limitMs - (this.now() - this.openedAt));
  }
  expired() {
    return this.remaining() <= 0;
  }
}
