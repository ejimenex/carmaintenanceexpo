import { StyleSheet } from "react-native";
import { colors } from "./FormControls";

export const formScreenStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 18,
  },
  pageHeader: {
    gap: 2,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.accent,
    textTransform: "uppercase",
  },
  pageTitle: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.2,
  },
  pageSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
    marginTop: 0,
  },
  section: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionAccentBar: {
    width: 3,
    height: 14,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: 0.2,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 16,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
});
