import { messages } from "./messages";
import { brand } from "../branding/identity";
export const tr = {
  title: brand.title,
  subtitle: brand.subtitle,
  slogan: brand.slogan,
  draft: "Prototip · Taslak sorular",
  motivation: "Her soru yeni bir şey öğrenmek için fırsat.",
  tabs: [
    { label: messages.tr["nav.home"], href: "/", icon: "home" },
    { label: messages.tr["journey.nav"], href: "/journey", icon: "map" },
    {
      label: messages.tr["nav.ranking"],
      href: "/ranking",
      icon: "bar-chart-2",
    },
    { label: messages.tr["nav.profile"], href: "/profile", icon: "user" },
  ],
} as const;
