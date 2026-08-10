import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import AppFooterComponent from "@/components/AppFooterComponent";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { translatedMaintenanceDetailModuleService } from "@/services/translatedModulesService";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type MaintenanceDetailListItem = {
  id: string;
  name?: string | null;
  description?: string | null;
  cost?: number | null;
  maintenanceTypeName?: string | null;
  statusName?: string | null;
};

export default function MaintenanceDetailsByHeaderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const processHeaderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [records, setRecords] = useState<MaintenanceDetailListItem[]>([]);

  const load = useCallback(async () => {
    if (!processHeaderId) {
      setRecords([]);
      return;
    }

    setLoading(true);
    try {
      const response = await translatedMaintenanceDetailModuleService.getByHeader(
        processHeaderId,
      );

      if (response.success) {
        const items = (response.data ?? []) as MaintenanceDetailListItem[];
        setRecords(items);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not load maintenance details",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not load maintenance details");
    } finally {
      setLoading(false);
    }
  }, [processHeaderId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const subtitle = useMemo(
    () => `${records.length} detail records`,
    [records.length],
  );

  const totalCost = useMemo(
    () =>
      records.reduce((total, item) => {
        const value = Number(item.cost ?? 0);
        return Number.isFinite(value) ? total + value : total;
      }, 0),
    [records],
  );

  function onAdd() {
    if (!processHeaderId) {
      showErrorAlert("Error", "Missing process header id");
      return;
    }

    router.push(`/maintenances/detail/add/${processHeaderId}` as never);
  }

  function onView(item: MaintenanceDetailListItem) {
    router.push(`/maintenances/detail/edit/${item.id}` as never);
  }

  function onDelete(item: MaintenanceDetailListItem) {
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Delete detail",
        `Do you want to delete ${item.name || "this detail"}?`,
        { confirmText: "Delete", cancelText: "Cancel" },
      );

      if (!confirmed) {
        return;
      }

      setDeletingId(item.id);
      try {
        const response =
          await translatedMaintenanceDetailModuleService.deleteById(item.id);

        if (response.success) {
          showSuccessAlert("Success", "Detail deleted successfully");
          await load();
          return;
        }

        showErrorAlert("Error", response.message ?? "Could not delete detail");
      } catch {
        showErrorAlert("Error", "Could not delete detail");
      } finally {
        setDeletingId(null);
      }
    })();
  }

  return (
    <SafeAreaView style={s.screen}>
      <View style={localStyles.headerWrap}>
        <View style={s.pageHeader}>
          <Text style={s.eyebrow}>Process details</Text>
          <Text style={s.pageTitle}>Maintenance Details</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>

        <Pressable style={localStyles.addButton} onPress={onAdd}>
          <Text style={localStyles.addButtonText}>+ Add</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={localStyles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListEmptyComponent={
            <View style={localStyles.emptyWrap}>
              <Text style={localStyles.emptyText}>No details found for this maintenance</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={localStyles.itemCard}>
              <Text style={localStyles.itemTitle}>{item.name || "Untitled detail"}</Text>
              <Text style={localStyles.itemMeta}>
                {item.description?.trim() || "No description"}
              </Text>
              <View style={localStyles.rowWrap}>
                <Text style={localStyles.itemMeta}>
                  Type: {item.maintenanceTypeName || "N/A"}
                </Text>
              </View>
              <Text style={localStyles.itemCost}>Cost: {Number(item.cost ?? 0).toFixed(2)}</Text>

              <View style={localStyles.actionsRow}>
                <Pressable onPress={() => onView(item)}>
                  <Text style={localStyles.link}>Ver</Text>
                </Pressable>
                <Pressable
                  disabled={deletingId === item.id}
                  onPress={() => onDelete(item)}
                >
                  <Text
                    style={[
                      localStyles.link,
                      localStyles.linkDanger,
                      deletingId === item.id ? { opacity: 0.5 } : null,
                    ]}
                  >
                    Eliminar
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
          ListFooterComponent={
            records.length > 0 ? (
              <View style={localStyles.totalWrap}>
                <Text style={localStyles.totalLabel}>Total listed cost</Text>
                <Text style={localStyles.totalValue}>{totalCost.toFixed(2)}</Text>
              </View>
            ) : null
          }
        />
      )}

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/maintenances"
      />
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
    gap: 12,
  },
  addButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#0E7C6B",
    backgroundColor: "#E4F2EF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addButtonText: {
    color: "#0E7C6B",
    fontSize: 14,
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  itemCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6EBEA",
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  itemTitle: {
    color: "#10201D",
    fontSize: 15,
    fontWeight: "800",
  },
  itemMeta: {
    color: "#5B6B67",
    fontSize: 13,
  },
  rowWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  itemCost: {
    color: "#10201D",
    fontSize: 14,
    fontWeight: "700",
  },
  actionsRow: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  link: {
    color: "#0E7C6B",
    fontSize: 13,
    fontWeight: "700",
  },
  linkDanger: {
    color: "#B3261E",
  },
  totalWrap: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#E6EBEA",
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalLabel: {
    color: "#5B6B67",
    fontSize: 13,
    fontWeight: "700",
  },
  totalValue: {
    color: "#10201D",
    fontSize: 16,
    fontWeight: "800",
  },
  emptyWrap: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6EBEA",
    borderRadius: 14,
    padding: 16,
  },
  emptyText: {
    color: "#5B6B67",
    fontSize: 13,
  },
});
