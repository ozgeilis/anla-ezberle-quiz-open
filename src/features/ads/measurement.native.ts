import { requireOptionalNativeModule } from "expo";
import { createCountGate, type CountedEvent } from "./countGate";

interface InstallMeasurementModule {
  setAllowed(allowed: boolean): Promise<boolean>;
  count(event: CountedEvent): Promise<void>;
}
const native = () =>
  requireOptionalNativeModule<InstallMeasurementModule>("InstallMeasurement");
const gate = createCountGate((event) => {
  // Measuring never stands between a player and the game or its ads.
  void native()
    ?.count(event)
    .catch(() => undefined);
});
/** Lets Google count this install and its rounds, or stops it, as the player has chosen. */
export async function measureInstalls(allowed: boolean) {
  let started = false;
  try {
    started = (await native()?.setAllowed(allowed)) ?? false;
  } catch {
    /* An unmeasured install plays exactly the same game. */
  }
  gate.decide(started);
}
export const countEvent = gate.count;
