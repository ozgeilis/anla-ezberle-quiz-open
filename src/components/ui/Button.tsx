import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";
import {
  brandColors,
  colors as c,
  shadows,
  typeScale,
  useTheme,
} from "../../theme/tokens";
import { Tap } from "./Pressable";
import { Icon, IconName, Txt } from "./primitives";
import { LinearGradient } from "expo-linear-gradient";
import { actionGradients } from "../../theme/palette";
import { s } from "./styles";
export function Button({
  title,
  accessibilityLabel,
  onPress,
  icon,
  trailing,
  variant = "green",
  compact = false,
  fill = false,
  disabled,
  style,
  loading = false,
  status = "idle",
}: {
  title: string;
  accessibilityLabel?: string;
  onPress: () => unknown;
  icon?: IconName;
  trailing?: IconName;
  variant?:
    | "orange"
    | "mustard"
    | "green"
    | "blue"
    | "outline"
    | "danger"
    | "coral"
    | "violet";
  compact?: boolean;
  fill?: boolean;
  disabled?: boolean;
  loading?: boolean;
  status?: "idle" | "success" | "error";
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const [pending, setPending] = useState(false);
  const locked = useRef(false),
    alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const working = loading || pending;
  const press = () => {
    if (locked.current || disabled || working) return;
    locked.current = true;
    try {
      const result = onPress();
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setPending(true);
        void Promise.resolve(result)
          .finally(() => {
            locked.current = false;
            if (alive.current) setPending(false);
          })
          .catch(() => undefined);
      } else locked.current = false;
    } catch (error) {
      locked.current = false;
      throw error;
    }
  };
  const goldAction = variant === "orange" || variant === "mustard";
  // Existing action semantics retained; one solid turquoise primary family.
  const fill_ = disabled
    ? theme.panel
    : variant === "coral"
      ? "#FF7557"
      : variant === "violet"
        ? "#6A45E8"
        : goldAction
          ? brandColors.gold
          : variant === "danger"
            ? brandColors.danger
            : theme.primary;
  const textColor = disabled
    ? theme.muted
    : variant === "coral" ||
        variant === "violet" ||
        variant === "green" ||
        variant === "blue"
      ? c.white
      : variant === "outline"
        ? theme.text
        : goldAction
          ? brandColors.dark
          : variant === "danger"
            ? c.white
            : theme.onPrimary;
  const gradient = disabled
    ? null
    : variant === "coral"
      ? actionGradients.coral
      : variant === "violet"
        ? actionGradients.violet
        : goldAction
          ? actionGradients.sun
          : variant === "green" || variant === "blue"
            ? actionGradients.teal
            : null;
  const content = (
    <View
      style={[
        s.buttonContent,
        compact && {
          minHeight: 42,
          paddingVertical: 8,
          paddingHorizontal: 8,
          gap: 6,
        },
      ]}
    >
      {working ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        icon &&
        (goldAction ? (
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 18,
              backgroundColor: disabled ? theme.border : brandColors.dark,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon
              name={icon}
              color={disabled ? theme.muted : brandColors.gold}
              size={14}
            />
          </View>
        ) : (
          <Icon name={icon} color={textColor} size={20} />
        ))
      )}
      <Txt
        weight="bold"
        size={compact ? 14 : typeScale.action}
        color={textColor}
        style={{ flexShrink: 1, textAlign: "center" }}
      >
        {/* Android rounds the label's width down on some densities and drops
            the last word; a trailing hair space leaves room for it. */}
        {Platform.OS === "android" ? `${title}\u200A` : title}
      </Txt>
      {trailing && <Icon name={trailing} color={textColor} size={20} />}
    </View>
  );
  return (
    <Tap
      label={accessibilityLabel ?? title}
      fill={fill}
      onPress={press}
      disabled={disabled || working}
      style={[
        s.button,
        {
          borderColor:
            status === "error"
              ? theme.danger
              : status === "success"
                ? theme.success
                : variant === "outline"
                  ? theme.border
                  : "transparent",
          backgroundColor: variant === "outline" ? "transparent" : fill_,
          opacity: 1,
          boxShadow: disabled
            ? "none"
            : goldAction
              ? shadows.goldButton
              : variant === "outline"
                ? shadows.card
                : shadows.button,
        },
        style,
        compact && { minHeight: 44, borderRadius: 16 },
      ]}
    >
      {gradient && (
        <LinearGradient
          colors={gradient}
          pointerEvents="none"
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        />
      )}
      {content}
    </Tap>
  );
}
export function IconButton({
  name,
  label,
  onPress,
  light = false,
}: {
  name: IconName;
  label: string;
  onPress: () => void;
  light?: boolean;
}) {
  const theme = useTheme();
  return (
    <Tap
      onPress={onPress}
      label={label}
      style={[
        s.iconButton,
        {
          backgroundColor: light ? "rgba(255,255,255,0.1)" : theme.card,
          borderColor: light ? "rgba(255,255,255,0.18)" : theme.border,
          borderWidth: 1.5,
        },
      ]}
    >
      <Icon
        name={name}
        color={light ? c.white : theme.dark ? c.tealLight : c.teal}
      />
    </Tap>
  );
}

export function TextAction({
  title,
  color,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
}) {
  const theme = useTheme();
  return (
    <Tap
      label={title}
      onPress={onPress}
      disabled={disabled}
      style={{
        minHeight: 48,
        paddingHorizontal: 8,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Txt size={13} weight="semibold" color={color ?? theme.accent}>
        {title}
      </Txt>
    </Tap>
  );
}
