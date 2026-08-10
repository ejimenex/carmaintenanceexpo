import { colors } from "@/app/files/FormControls";
import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import AppFooterComponent from "@/components/AppFooterComponent";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { translatedProcessInsuranceDetailModuleService } from "@/services/translatedModulesService";
import { Ionicons } from "@expo/vector-icons";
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

type InsuranceListItem = {
  id: string;
  policyNumber?: string | null;
  coverageStartDate?: string | null;
  coverageEndDate?: string | null;
  amount?: number | null;
  currency?: string | null;
};

function formatDate(value?: string | null): string {
  if (!value) {
    return "N/A";
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "N/A" : parsed.toLocaleDateString();
}

function formatAmount(value?: number | null): string {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount.toFixed(2) : "0.00";
}

export default function MaintenanceInsuranceByHeaderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const processHeaderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [records, setRecords] = useState<InsuranceListItem[]>([]);

  const load = useCallback(async () => {
    if (!processHeaderId) {
      setRecords([]);
      return;
    }

    setLoading(true);
    try {
      const response =
        await translatedProcessInsuranceDetailModuleService.getByHeader(
          processHeaderId,
        );

      if (response.success) {
        const items = (response.data ?? []) as unknown as InsuranceListItem[];
        setRecords(items);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudieron cargar los seguros",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudieron cargar los seguros");
    } finally {
      setLoading(false);
    }
  }, [processHeaderId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const subtitle = useMemo(() => {
    const count = records.length;
    return `${count} póliza${count === 1 ? "" : "s"} registrada${count === 1 ? "" : "s"}`;
  }, [records.length]);

  const totalAmount = useMemo(
    () =>
      records.reduce((total, item) => {
        const value = Number(item.amount ?? 0);
        return Number.isFinite(value) ? total + value : total;
      }, 0),
    [records],
  );

  function onAdd() {
    if (!processHeaderId) {
      showErrorAlert("Error", "Falta el id del mantenimiento");
      return;
    }

    router.push(`/maintenances/insurance/add/${processHeaderId}` as never);
  }

  function onView(item: InsuranceListItem) {
    router.push(`/maintenances/insurance/view/${item.id}` as never);
  }

  function onEdit(item: InsuranceListItem) {
    router.push(`/maintenances/insurance/edit/${item.id}` as never);
  }

  function onDelete(item: InsuranceListItem) {
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Eliminar póliza",
        `¿Deseas eliminar la póliza ${item.policyNumber || "seleccionada"}?`,
        { confirmText: "Eliminar", cancelText: "Cancelar" },
      );

      if (!confirmed) {
        return;
      }

      setDeletingId(item.id);
      try {
        const response =
          await translatedProcessInsuranceDetailModuleService.remove(item.id);

        if (response.success) {
          showSuccessAlert("Éxito", "Póliza eliminada correctamente");
          await load();
          return;
        }

        showErrorAlert(
          "Error",
          response.message ?? "No se pudo eliminar la póliza",
        );
      } catch {
        showErrorAlert("Error", "No se pudo eliminar la póliza");
      } finally {
        setDeletingId(null);
      }
    })();
  }

  return (
    <SafeAreaView style={s.screen}>
      <View style={localStyles.headerWrap}>
        <View style={localStyles.headerTop}>
          <View style={localStyles.headerIconWrap}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={colors.accent}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow}>Proceso de seguro</Text>
            <Text style={s.pageTitle}>Seguros</Text>
            <Text style={s.pageSubtitle}>{subtitle}</Text>
          </View>
        </View>

        <Pressable style={localStyles.addButton} onPress={onAdd}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={localStyles.addButtonText}>Agregar</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={localStyles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListEmptyComponent={
            <View style={localStyles.emptyWrap}>
              <Ionicons
                name="document-text-outline"
                size={28}
                color={colors.inkFaint}
              />
              <Text style={localStyles.emptyText}>
                Todavía no hay pólizas registradas para este mantenimiento
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={localStyles.itemCard}>
              <View style={localStyles.itemTopRow}>
                <Text style={localStyles.itemTitle} numberOfLines={1}>
                  Póliza {item.policyNumber || "N/A"}
                </Text>
                {item.currency ? (
                  <View style={localStyles.currencyBadge}>
                    <Text style={localStyles.currencyBadgeText}>
                      {item.currency}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={localStyles.rowWrap}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={colors.inkMuted}
                />
                <Text style={localStyles.itemMeta}>
                  {formatDate(item.coverageStartDate)} —{" "}
                  {formatDate(item.coverageEndDate)}
                </Text>
              </View>

              <Text style={localStyles.itemAmount}>
                {formatAmount(item.amount)} {item.currency || ""}
              </Text>

              <View style={localStyles.actionsRow}>
                <Pressable
                  style={localStyles.iconBtn}
                  onPress={() => onView(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Ver póliza"
                >
                  <Ionicons name="eye-outline" size={18} color="#2563EB" />
                </Pressable>
                <Pressable
                  style={localStyles.iconBtn}
                  onPress={() => onEdit(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Editar póliza"
                >
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color={colors.accent}
                  />
                </Pressable>
                <Pressable
                  style={localStyles.iconBtn}
                  disabled={deletingId === item.id}
                  onPress={() => onDelete(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Eliminar póliza"
                >
                  {deletingId === item.id ? (
                    <ActivityIndicator size="small" color={colors.danger} />
                  ) : (
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={colors.danger}
                    />
                  )}
                </Pressable>
              </View>
            </View>
          )}
          ListFooterComponent={
            records.length > 0 ? (
              <View style={localStyles.totalWrap}>
                <Text style={localStyles.totalLabel}>Total asegurado</Text>
                <Text style={localStyles.totalValue}>
                  {totalAmount.toFixed(2)}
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
    paddingBottom: 12,
    gap: 14,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  headerIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  addButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  itemCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 8,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  itemTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  itemTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
  },
  currencyBadge: {
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  currencyBadgeText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: "800",
  },
  rowWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  itemMeta: {
    color: colors.inkMuted,
    fontSize: 13,
  },
  itemAmount: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  actionsRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  totalWrap: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalLabel: {
    color: colors.inkMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  totalValue: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800",
  },
  emptyWrap: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    color: colors.inkMuted,
    fontSize: 13,
    textAlign: "center",
  },
});
