import { meclisMessages } from "../../localization/meclis-messages";
import type { MessageKey } from "../../localization/messages";
/** Server codes in plain words; an unknown one never reaches the player raw. */
export function meclisErrorText(t: (key: MessageKey) => string, code: string) {
  const key = `meclis.error.${code}`;
  return t(
    Object.hasOwn(meclisMessages.tr, key)
      ? (key as MessageKey)
      : "meclis.error.other",
  );
}
