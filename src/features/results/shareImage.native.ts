import * as Sharing from "expo-sharing";
import type { ComponentRef, RefObject } from "react";
import type { View } from "react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";

/** Opens the phone's own share sheet with the card as a picture. */
export async function shareImage(
  card: RefObject<ComponentRef<typeof View> | null>,
  title: string,
): Promise<boolean> {
  if (!card.current || !(await Sharing.isAvailableAsync())) return false;
  const file = await captureRef(card, {
    format: "png",
    result: "tmpfile",
    fileName: "islami-quiz-",
  });
  try {
    await Sharing.shareAsync(file, {
      mimeType: "image/png",
      UTI: "public.png",
      dialogTitle: title,
    });
    return true;
  } finally {
    // The other app may still be reading; the system clears leftovers as well.
    setTimeout(() => releaseCapture(file), 60_000);
  }
}
