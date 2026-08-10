import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import AppFooterComponent from "@/components/AppFooterComponent";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import {
  Catalog,
  translatedCatalogModuleService,
  translatedMaintenancePartModuleService,
} from "@/services/translatedModulesService";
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

type MaintenancePartListItem = {
  id: string;
  name?: string | null;
  quantity?: number | null;
  cost?: number | null;
  unitOfMeasure?: string | null;
  unitOfMeasureName?: string | null;
  totalCost?: number | null;
};

export default function MaintenancePartsByHeaderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const processHeaderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [records, setRecords] = useState<MaintenancePartListItem[]>([]);
  const [unitLabelById, setUnitLabelById] = useState<Map<string, string>>(
    new Map(),
  );

  const loadUnits = useCallback(async () => {
    try {
      const response = await translatedCatalogModuleService.getUnitOfMeasure();
      if (response.success) {
        const map = new Map(
          (response.data ?? []).map((item: Catalog) => [
            item.id ?? item.code,
            item.name,
          ]),
        );
        setUnitLabelById(map);
      }
    } catch {
      // Silently ignore: labels fall back to raw values.
    }
  }, []);

  const load = useCallback(async () => {
    if (!processHeaderId) {
      setRecords([]);
      return;
    }

    setLoading(true);
    try {
      const response =
        await translatedMaintenancePartModuleService.getByHeader(
          processHeaderId,
        );

      if (response.success) {
        const items = (response.data ?? []) as MaintenancePartListItem[];
        setRecords(items);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not load maintenance parts",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not load maintenance parts");
    } finally {
      setLoading(false);
    }
  }, [processHeaderId]);

  useFocusEffect(
    useCallback(() => {
      void loadUnits();
      void load();
    }, [load, loadUnits]),
  );

  const subtitle = useMemo(
    () => `${records.length} part records`,
    [records.length],
  );

  const totalCost = useMemo(
    () =>
      records.reduce((total, item) => {
        const value =
          item.totalCost ?? Number(item.quantity ?? 0) * Number(item.cost ?? 0);
        return Number.isFinite(value) ? total + value : total;
      }, 0),
    [records],
  );

  function onAdd() {
    if (!processHeaderId) {
      showErrorAlert("Error", "Missing process header id");
      return;
    }

    router.push(`/maintenances/parts/add/${processHeaderId}` as never);
  }

  function onDelete(item: MaintenancePartListItem) {
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Delete part",
        `Do you want to delete ${item.name || "this part"}?`,
        { confirmText: "Delete", cancelText: "Cancel" },
      );

      if (!confirmed) {
        return;
      }

      setDeletingId(item.id);
      try {
        const response =
          await translatedMaintenancePartModuleService.deleteById(item.id);

        if (response.success) {
          showSuccessAlert("Success", "Part deleted successfully");
          await load();
          return;
        }

        showErrorAlert("Error", response.message ?? "Could not delete part");
      } catch {
        showErrorAlert("Error", "Could not delete part");
      } finally {
        setDeletingId(null);
      }
    })();
  }

  return (
    <SafeAreaView style={s.screen}>
      <View style={localStyles.headerWrap}>
        <View style={s.pageHeader}>
          <Text style={s.eyebrow}>Process parts</Text>
          <Text style={s.pageTitle}>Maintenance Parts</Text>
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
              <Text style={localStyles.emptyText}>
                No parts found for this maintenance
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const quantity = Number(item.quantity ?? 0);
            const cost = Number(item.cost ?? 0);
            const total = item.totalCost ?? quantity * cost;
            const unitLabel =
              item.unitOfMeasureName ||
              (item.unitOfMeasure
                ? unitLabelById.get(item.unitOfMeasure)
                : undefined) ||
              "N/A";

            return (
              <View style={localStyles.itemCard}>
                <Text style={localStyles.itemTitle}>
                  {item.name || "Untitled part"}
                </Text>
                <Text style={localStyles.itemMeta}>
                  Qty: {quantity} | Unit: {unitLabel} | Cost: {cost.toFixed(2)}
                </Text>
                <Text style={localStyles.itemCost}>
                  Total: {total.toFixed(2)}
                </Text>

                <View style={localStyles.actionsRow}>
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
            );
          }}
          ListFooterComponent={
            records.length > 0 ? (
              <View style={localStyles.totalWrap}>
                <Text style={localStyles.totalLabel}>Total listed cost</Text>
                <Text style={localStyles.totalValue}>
                  {totalCost.toFixed(2)}
                </Text>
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
