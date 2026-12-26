import { Platform, StyleSheet } from "react-native";
import { radius, shadows, space } from "../../theme/tokens";
/** Text fields draw their own frame; the browser must not add a second one. */
export const bareInput: object =
  Platform.OS === "web" ? { outlineStyle: "none" } : {};
export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  card: {
    borderRadius: radius.card,
    padding: space.lg,
    borderWidth: 1.5,
    boxShadow: shadows.card,
  },
  button: {
    minHeight: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    overflow: "hidden",
    boxShadow: shadows.button,
    marginVertical: 0,
  },
  buttonContent: {
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    minHeight: 51,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: space.md,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  chip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "#6A48F0",
  },
  backdrop: {
    flex: 1,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(9,47,70,0.7)",
  },
  dialog: {
    width: "100%",
    maxWidth: 380,
    padding: 20,
    borderRadius: 24,
    gap: 8,
  },
});
