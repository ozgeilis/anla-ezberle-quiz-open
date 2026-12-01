/** Per-round presentation only. Does not award XP or permanent achievements. */
export type ResultTier =
  "perfect" | "excellent" | "steady" | "beginning" | "learning";
const tiers = {
  perfect: {
    title: "Mükemmel!",
    message: "Tüm soruları doğru cevapladın. Muhteşem bir başarı!",
    advice: "Bu güzel sonucu yeni konular keşfederek pekiştir.",
    label: "Altın şampiyonluk kupası",
    accent: "#E7D3A6",
    fill: "#CDA85E",
    background: ["#126052", "#073D35", "#052C27"],
  },
  excellent: {
    title: "Harika!",
    message:
      "Soruları başarıyla tamamladın. Bilgilerini güçlendirmeye devam et!",
    advice: "Düzenli pratik bilgilerini daha da kalıcı kılar.",
    label: "Altın yıldızlı başarı madalyası",
    accent: "#E7D3A6",
    fill: "#CDA85E",
    background: ["#126052", "#073D35", "#052C27"],
  },
  steady: {
    title: "Gayet iyi!",
    message: "Biraz daha pratikle çok daha iyi sonuçlar elde edebilirsin.",
    advice: "Yanlışlarını incele, bir sonraki turda hedefe biraz daha yaklaş.",
    label: "Hedef tahtası ve isabet eden altın ok",
    accent: "#E7D3A6",
    fill: "#CDA85E",
    background: ["#126052", "#073D35", "#052C27"],
  },
  beginning: {
    title: "İyi bir başlangıç!",
    message: "Her yeni soru öğrenmek için bir fırsat. Güzel ilerliyorsun!",
    advice: "Küçük adımlar büyük bir öğrenme yolculuğuna dönüşür.",
    label: "Bronz madalya ve yükselen yıldız",
    accent: "#E7D3A6",
    fill: "#CDA85E",
    background: ["#126052", "#073D35", "#052C27"],
  },
  learning: {
    title: "Pes etme!",
    message:
      "Hatalar öğrenmenin bir parçası. Tekrar denediğinde daha iyi yapabilirsin!",
    advice: "Açıklamalara göz at; öğrendiğin her bilgi seninle kalır.",
    label: "Öğrenme kitabı ve gelişim filizi",
    accent: "#E7D3A6",
    fill: "#CDA85E",
    background: ["#126052", "#073D35", "#052C27"],
  },
} as const;
export function resultPresentation(correct: number, total: number) {
  if (
    !Number.isInteger(total) ||
    total < 1 ||
    !Number.isInteger(correct) ||
    correct < 0 ||
    correct > total
  )
    throw new RangeError("Invalid result counts");
  const tier: ResultTier =
    correct === total
      ? "perfect"
      : correct * 100 >= total * 80
        ? "excellent"
        : correct * 100 >= total * 60
          ? "steady"
          : correct * 100 >= total * 40
            ? "beginning"
            : "learning";
  return {
    tier,
    ...tiers[tier],
    fraction: correct / total,
    percent: Math.round((correct / total) * 1000) / 10,
    confetti: tier === "perfect" ? 24 : tier === "excellent" ? 12 : 0,
  };
}
