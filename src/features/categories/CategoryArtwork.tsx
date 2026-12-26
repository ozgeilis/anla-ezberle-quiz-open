import React from "react";
import {
  GameIllustration,
  type GameArtId,
} from "../../components/game/GameIllustration";
import type { TopicArtworkId } from "../../components/game/TopicArtwork";
import type { LearningThemeId } from "../../content/questions/learning-topics-v1";
export type CategoryArtworkId = TopicArtworkId | LearningThemeId;
const illustration: Partial<Record<CategoryArtworkId, GameArtId>> = {
  quran: "quran",
  dualar: "quran",
  siyer: "siyer",
  sahabe: "siyer",
  peygamberler: "siyer",
  fikih: "fikih",
  akaid: "quran",
  ahlak: "progress",
  islam_tarihi: "history",
  medeniyet: "history",
  children: "children",
  ramazan: "daily",
  kadir_gecesi: "quran",
  ramazan_bayrami: "success",
  kurban_bayrami: "fikih",
  hac_mevsimi: "history",
  muharrem_asura: "daily",
  peygamberimizin_hayati: "siyer",
  kadin_sahabeler: "siyer",
};
export function CategoryArtwork({ id }: { id: CategoryArtworkId }) {
  return (
    <GameIllustration
      name={illustration[id] ?? "history"}
      size={112}
      testID={`category-art-${id}`}
      style={{ width: "100%", height: 112 }}
    />
  );
}
