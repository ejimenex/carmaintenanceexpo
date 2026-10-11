import { colors } from "@/app/files/FormControls";
import AppFooterComponent from "@/components/AppFooterComponent";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { translatedProcessTaxeDetailModuleService } from "@/services/translatedModulesService";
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

type TaxListItem = {
  id: string;
  description?: string | null;
  amount?: number | null;
  currency?: string | null;
};

function formatAmount(value?: number | null): string {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount.toFixed(2) : "0.00";
}

export default function MaintenanceTaxesByHeaderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const processHeaderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [records, setRecords] = useState<TaxListItem[]>([]);

  const load = useCallback(async () => {
    if (!processHeaderId) {
      setRecords([]);
      return;
    }

    setLoading(true);
    try {
      const response =
        await translatedProcessTaxeDetailModuleService.getByHeader(
          processHeaderId,
        );

      if (response.success) {
        const items = (response.data ?? []) as unknown as TaxListItem[];
        setRecords(items);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudieron cargar los impuestos",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudieron cargar los impuestos");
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
    return `${count} impuesto${count === 1 ? "" : "s"} registrado${count === 1 ? "" : "s"}`;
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

    router.push(`/maintenances/taxes/add/${processHeaderId}` as never);
  }

  function onView(item: TaxListItem) {
    router.push(`/maintenances/taxes/view/${item.id}` as never);
  }

  function onEdit(item: TaxListItem) {
    router.push(`/maintenances/taxes/edit/${item.id}` as never);
  }

  function onDelete(item: TaxListItem) {
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Eliminar impuesto",
        `¿Deseas eliminar ${item.description || "este impuesto"}?`,
        { confirmText: "Eliminar", cancelText: "Cancelar" },
      );

      if (!confirmed) {
        return;
      }

      setDeletingId(item.id);
      try {
        const response =
          await translatedProcessTaxeDetailModuleService.remove(item.id);

        if (response.success) {
          showSuccessAlert("Éxito", "Impuesto eliminado correctamente");
          await load();
          return;
        }

        showErrorAlert(
          "Error",
          response.message ?? "No se pudo eliminar el impuesto",
        );
      } catch {
        showErrorAlert("Error", "No se pudo eliminar el impuesto");
      } finally {
        setDeletingId(null);
      }
    })();
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.headerWrap}>
        <View style={styles.headerTop}>
          <View style={styles.headerIconWrap}>
            <Ionicons name="receipt-outline" size={20} color={colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>Proceso de impuestos</Text>
            <Text style={styles.title}>Impuestos</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>

        <Pressable style={styles.addButton} onPress={onAdd}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.addButtonText}>Agregar</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons
                name="document-text-outline"
                size={28}
                color={colors.inkFaint}
              />
              <Text style={styles.emptyText}>
                Todavía no hay impuestos registrados para este mantenimiento
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <View style={styles.itemTopRow}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.description || "Sin descripcion"}
                </Text>
                {item.currency ? (
                  <View style={styles.currencyBadge}>
                    <Text style={styles.currencyBadgeText}>
                      {item.currency}
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text style={styles.itemAmount}>
                {formatAmount(item.amount)} {item.currency || ""}
              </Text>

              <View style={styles.actionsRow}>
                <Pressable
                  style={styles.iconBtn}
                  onPress={() => onView(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Ver impuesto"
                >
                  <Ionicons name="eye-outline" size={18} color="#2563EB" />
                </Pressable>
                <Pressable
                  style={styles.iconBtn}
                  onPress={() => onEdit(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Editar impuesto"
                >
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color={colors.accent}
                  />
                </Pressable>
                <Pressable
                  style={styles.iconBtn}
                  disabled={deletingId === item.id}
                  onPress={() => onDelete(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Eliminar impuesto"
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
              <View style={styles.totalWrap}>
                <Text style={styles.totalLabel}>Total de impuestos</Text>
                <Text style={styles.totalValue}>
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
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
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.accent,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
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
