import type { FullscreenAd } from "./runtime.types";
export interface RewardedPort {
  load(): void;
  show(): Promise<unknown>;
  destroy(): void;
  listen(
    event: "loaded" | "earned" | "closed" | "error",
    fn: () => void,
  ): () => void;
}
/** One request, one presentation. Only an earned reward resolves true. */
export function createRewarded(
  port: RewardedPort,
  onReady: (ready: boolean) => void,
): FullscreenAd {
  let state: "idle" | "loading" | "ready" | "showing" | "done" = "idle";
  let earned = false;
  let complete: ((earned: boolean) => void) | null = null;
  const settle = () => {
    if (state === "done") return;
    state = "done";
    onReady(false);
    const done = complete;
    complete = null;
    done?.(earned);
  };
  const stop = [
    port.listen("loaded", () => {
      if (state !== "loading") return;
      state = "ready";
      onReady(true);
    }),
    port.listen("earned", () => {
      if (state === "showing") earned = true;
    }),
    port.listen("closed", settle),
    port.listen("error", settle),
  ];
  return {
    load() {
      if (state !== "idle") return;
      state = "loading";
      try {
        port.load();
      } catch {
        settle();
      }
    },
    show() {
      if (state !== "ready") return Promise.resolve(false);
      state = "showing";
      return new Promise<boolean>((resolve) => {
        complete = resolve;
        try {
          void port.show().catch(settle);
        } catch {
          settle();
        }
      });
    },
    dispose() {
      settle();
      stop.forEach((off) => off());
      port.destroy();
    },
  };
}
