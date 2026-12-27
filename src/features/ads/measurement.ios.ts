import { requireOptionalNativeModule } from "expo";

interface InstallMeasurementModule {
  setAllowed(allowed: boolean): Promise<boolean>;
}
/** Lets Google count this install, or stops it, as the player has chosen. */
export async function measureInstalls(allowed: boolean) {
  try {
    await requireOptionalNativeModule<InstallMeasurementModule>(
      "InstallMeasurement",
    )?.setAllowed(allowed);
  } catch {
    /* Measuring never stands between a player and the game or its ads. */
  }
}
