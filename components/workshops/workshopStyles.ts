import { StyleSheet } from "react-native";

export const workshopStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  content: {
    paddingBottom: 96,
  },
  pageHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000000",
    flex: 1,
  },
  pageSubtitle: {
    fontSize: 15,
    color: "#6B7280",
    marginTop: 2,
  },
  textAction: {
    fontSize: 17,
    fontWeight: "600",
    color: "#007AFF",
  },
  searchInput: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 17,
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 8,
  },
  group: {
    marginHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#C6C6C8",
    overflow: "hidden",
  },
  field: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#C6C6C8",
  },
  fieldLast: {
    borderBottomWidth: 0,
  },
  label: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 6,
  },
  input: {
    fontSize: 17,
    color: "#000000",
    padding: 0,
  },
  error: {
    fontSize: 13,
    color: "#FF3B30",
    marginTop: 6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#F2F2F7",
  },
  chipSelected: {
    backgroundColor: "#007AFF",
  },
  chipText: {
    fontSize: 15,
    color: "#000000",
  },
  chipTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#C6C6C8",
    marginLeft: 16,
  },
  listItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
  },
  listTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000000",
  },
  listMeta: {
    fontSize: 15,
    color: "#6B7280",
    marginTop: 4,
  },
  listActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  iconActionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EFF6FF",
  },
  iconActionButtonDanger: {
    backgroundColor: "#FEE2E2",
  },
  link: {
    fontSize: 15,
    fontWeight: "500",
    color: "#007AFF",
  },
  linkDanger: {
    color: "#FF3B30",
  },
  empty: {
    textAlign: "center",
    fontSize: 17,
    color: "#6B7280",
    marginTop: 48,
    paddingHorizontal: 24,
  },
  footerNote: {
    textAlign: "center",
    fontSize: 13,
    color: "#8E8E93",
    paddingVertical: 16,
  },
});
