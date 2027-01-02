import type { ComponentRef, RefObject } from "react";
import type { View } from "react-native";

/** Browsers copy the text instead; pictures are shared from the phone apps. */
export async function shareImage(
  _card: RefObject<ComponentRef<typeof View> | null>,
  _title: string,
): Promise<boolean> {
  return false;
}
