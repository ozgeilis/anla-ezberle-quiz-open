import { isRightToLeft } from "../../localization/language";
import { useLanguage } from "../../localization/LanguageProvider";
import { needsBodyGlyphs } from "../../theme/font-family";
import Feather from "@expo/vector-icons/Feather";
import React, { ComponentProps, useEffect, useState } from "react";
import { AccessibilityInfo, Platform, Text, TextProps } from "react-native";
import { useGameDisplay } from "../../storage/GameProvider";
import {
  colors as c,
  fonts,
  displayFonts,
  scholarlyFonts,
  arabicFonts,
  typography,
  useTheme,
} from "../../theme/tokens";
export type IconName = ComponentProps<typeof Feather>["name"];
export function Icon({
  name,
  size = 20,
  color = c.teal,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const { language } = useLanguage();
  const mirrored =
    isRightToLeft(language) && /^(arrow|chevron)-(left|right)$/.test(name);
  return (
    <Feather
      name={name}
      size={size}
      color={color}
      style={mirrored ? { transform: [{ scaleX: -1 }] } : undefined}
      accessible={false}
      aria-hidden={true}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
export function Txt({
  children,
  size = 15,
  weight = "regular",
  color,
  tabular = false,
  face,
  maxFontSizeMultiplier,
  style,
  ...props
}: TextProps & {
  size?: number;
  weight?: keyof typeof fonts;
  face?: "body" | "display";
  color?: string;
  /** Equal-width digits for scores, counters and statistics. */
  tabular?: boolean;
}) {
  const { language } = useLanguage();
  const theme = useTheme();
  return (
    <Text
      {...props}
      // Dynamic Type stays on, but large display text is capped so titles
      // and names wrap by word instead of breaking mid-word at AX sizes.
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? (size >= 22 ? 1.4 : 2)}
      style={[
        {
          fontFamily: isRightToLeft(language)
            ? arabicFonts[weight]
            : needsBodyGlyphs(children)
              ? scholarlyFonts[weight]
              : face === "display" ||
                  (face !== "body" &&
                    (size >= 24 || props.accessibilityRole === "header"))
                ? displayFonts[
                    weight === "bold" || weight === "heavy"
                      ? "bold"
                      : "semibold"
                  ]
                : fonts[weight],
          fontSize: size,
          color: color ?? theme.text,
          lineHeight:
            Object.values(typography).find(([value]) => value === size)?.[1] ??
            Math.ceil(size * 1.4),
        },
        tabular && { fontVariant: ["tabular-nums"] as const },
        // Number-only texts would otherwise fall to the wrong edge. Native RTL
        // already mirrors "left"; the web does not.
        isRightToLeft(language) && {
          textAlign: Platform.OS === "web" ? "right" : "left",
        },
        style,
      ]}
    >
      {/* Android rounds a text box down on some densities and then drops the
          last word; a trailing hair space leaves room for it. */}
      {Platform.OS === "android" &&
      typeof children === "string" &&
      children.includes(" ")
        ? `${children}\u200A`
        : children}
    </Text>
  );
}
/** The phone's last answer: a new screen need not wait for it again. */
let systemReduces = true;
export function useReducedMotion() {
  const { profile } = useGameDisplay();
  const [system, setSystem] = useState(systemReduces);
  useEffect(() => {
    const learn = (reduces: boolean) => {
      systemReduces = reduces;
      setSystem(reduces);
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(learn);
    const listener = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      learn,
    );
    return () => listener.remove();
  }, []);
  return system || profile.reduceMotion;
}
