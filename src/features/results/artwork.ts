import type { ImageSourcePropType } from "react-native";
import type { ResultTier } from "./presentation";
import { gameArt } from "../../components/game/GameIllustration";
/** New artwork only. Thresholds, XP, record identity and reward policy are unchanged. */
export const resultArtwork: Record<ResultTier, ImageSourcePropType> = {
  perfect: gameArt.success,
  excellent: gameArt.success,
  steady: gameArt.progress,
  beginning: gameArt.encourage,
  learning: gameArt.encourage,
};
