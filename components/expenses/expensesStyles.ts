import { colors } from "@/app/files/FormControls";
import { StyleSheet } from "react-native";

export const expensesStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pageHeader: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  pageHeaderText: {
    flex: 1,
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
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.2,
  },
  pageSubtitle: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  textAction: {
    color: "#2563EB",
    fontWeight: "700",
    fontSize: 15,
  },
  list: {
    flex: 1,
    minHeight: 0,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  iconActionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEE2E2",
  },
  itemTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "700",
  },
  itemMeta: {
    color: colors.inkMuted,
    fontSize: 12,
  },
  itemAmount: {
    color: "#0E7C6B",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 4,
  },
  separator: {
    height: 10,
  },
  empty: {
    textAlign: "center",
    color: colors.inkMuted,
    marginTop: 18,
    fontSize: 13,
  },
  formContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 18,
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
  formCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 16,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  inlineGrow: {
    flex: 1,
  },
  addTypeButton: {
    borderRadius: 12,
    minHeight: 46,
    minWidth: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E4F2EF",
    borderWidth: 1,
    borderColor: "#BFE3DB",
    marginBottom: 20,
  },
  addTypeButtonText: {
    color: colors.accent,
    fontWeight: "800",
    fontSize: 24,
    lineHeight: 24,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  modalTitle: {
    color: colors.ink,
    fontWeight: "800",
    fontSize: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalActionSecondary: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modalActionPrimary: {
    borderRadius: 10,
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modalActionSecondaryText: {
    color: "#334155",
    fontWeight: "700",
  },
  modalActionPrimaryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
