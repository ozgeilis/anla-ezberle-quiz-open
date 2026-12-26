import type { Language } from "../localization/language";
import { addedQuestions } from "./added";
import { inAzerbaijani } from "./az";
import { withEasyQuestions } from "./easy";
import {
  CONTENT_CHANNEL,
  playableQuestions,
  type ContentChannel,
  type Question,
} from "./questions";
import { isRetired } from "./retired";
const banks = new Map<string, readonly Question[]>();
/** The questions new rounds draw from: the bank without its retired ones. */
export function playBank(
  channel: ContentChannel = "production",
  language: Language = "tr",
) {
  const only = language === "az" ? inAzerbaijani : () => true;
  const key = `${channel}:${language === "az"}`;
  let bank = banks.get(key);
  if (!bank) {
    bank = [
      ...playableQuestions(channel).filter((q) => !isRetired(q.id)),
      ...addedQuestions,
    ].filter(only);
    banks.set(key, bank);
  }
  return bank;
}
/** Everything a stage can use, limited to what its language offers. */
export function stageBank(channel?: ContentChannel, language?: Language) {
  const all = withEasyQuestions(playBank(channel, language));
  if (language !== "az") return all;
  let own = translated.get(all);
  if (!own) translated.set(all, (own = all.filter(inAzerbaijani)));
  return own;
}
const translated = new WeakMap<readonly Question[], readonly Question[]>();
export const availableQuestions = playBank(CONTENT_CHANNEL);
