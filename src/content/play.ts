import { addedQuestions } from "./added";
import {
  CONTENT_CHANNEL,
  playableQuestions,
  type ContentChannel,
  type Question,
} from "./questions";
import { isRetired } from "./retired";
const banks = new Map<ContentChannel, readonly Question[]>();
/** The questions new rounds draw from: the bank without its retired ones. */
export function playBank(channel: ContentChannel = "production") {
  let bank = banks.get(channel);
  if (!bank) {
    bank = [
      ...playableQuestions(channel).filter((q) => !isRetired(q.id)),
      ...addedQuestions,
    ];
    banks.set(channel, bank);
  }
  return bank;
}
export const availableQuestions = playBank(CONTENT_CHANNEL);
