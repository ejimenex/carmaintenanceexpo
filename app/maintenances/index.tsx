import AppFooterComponent from "@/components/AppFooterComponent";
import { vehicleStyles as s } from "@/components/vehicles/vehicleStyles";
import {
    showConfirmAlert,
    showErrorAlert,
    showInfoAlert,
    showSuccessAlert,
} from "@/services/appAlert";
import {
    ProcessHeaderGetRequest,
    ProcessHeaderPagedData,
    translatedProcessHeaderModuleService,
} from "@/services/translatedModulesService";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    SafeAreaView,
    Text,
    TextInput,
    View,
} from "react-native";

const DEFAULT_PAGE_SIZE = 10;

const EMPTY_PAGE: ProcessHeaderPagedData = {
  items: [],
  pageNumber: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  totalPages: 1,
  totalCount: 0,
  hasPreviousPage: false,
  hasNextPage: false,
};

type ProcessTypeMeta = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

const PROCESS_TYPE_META: Record<string, ProcessTypeMeta> = {
  PART: { label: "Repuestos", icon: "build-outline", color: "#D97706" },
  INSU: { label: "Seguro", icon: "shield-checkmark-outline", color: "#2563EB" },
  FUEL: { label: "Combustible", icon: "water-outline", color: "#0891B2" },
  TALL: { label: "Taller", icon: "car-sport-outline", color: "#7C3AED" },
  TAXE: { label: "Impuestos", icon: "receipt-outline", color: "#DC2626" },
};

function getProcessTypeMeta(processType?: string): ProcessTypeMeta {
  if (!processType) {
    return { label: "Otro", icon: "help-circle-outline", color: "#6B7280" };
  }

  return (
    PROCESS_TYPE_META[processType] ?? {
      label: processType,
      icon: "help-circle-outline",
      color: "#6B7280",
    }
  );
}

export default function MaintenancesScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState<ProcessHeaderPagedData>(EMPTY_PAGE);
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const records = useMemo(() => page.items ?? [], [page.items]);

  const load = useCallback(
    async (options?: {
      isRefresh?: boolean;
      pageNumber?: number;
      globalSearch?: string;
    }) => {
      const isRefresh = options?.isRefresh ?? false;
      const pageNumber = options?.pageNumber ?? 1;
      const globalSearch = options?.globalSearch ?? appliedSearch;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await translatedProcessHeaderModuleService.getPaged(
          pageNumber,
          DEFAULT_PAGE_SIZE,
          "createdAt",
          "desc",
          globalSearch.trim() || undefined,
        );

        if (response.success && response.data) {
          setPage({
            ...EMPTY_PAGE,
            ...response.data,
            items: response.data.items ?? [],
            pageNumber: response.data.pageNumber ?? pageNumber,
            pageSize: response.data.pageSize ?? DEFAULT_PAGE_SIZE,
          });
          return;
        }

        showErrorAlert(
          "Error",
          response.message ?? "Could not load maintenances",
        );
      } catch {
        showErrorAlert("Error", "Could not load maintenances");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [appliedSearch],
  );

  useFocusEffect(
    useCallback(() => {
      void load({ pageNumber: 1, globalSearch: appliedSearch });
    }, [appliedSearch, load]),
  );

  const onDelete = useCallback(
    (item: ProcessHeaderGetRequest) => {
      void (async () => {
        const confirmed = await showConfirmAlert(
          "Delete maintenance",
          `Do you want to delete ${item.processNumber || item.name || "this record"}?`,
          { confirmText: "Delete", cancelText: "Cancel" },
        );

        if (!confirmed) {
          return;
        }

        const response = await translatedProcessHeaderModuleService.remove(
          item.id,
        );
        if (response.success) {
          showSuccessAlert("Success", "Maintenance deleted successfully");

          const hasSingleItemOnPage = records.length === 1;
          const fallbackPageNumber =
            hasSingleItemOnPage && page.pageNumber > 1
              ? page.pageNumber - 1
              : page.pageNumber;

          await load({
            pageNumber: fallbackPageNumber,
            globalSearch: appliedSearch,
          });
          return;
        }

        showErrorAlert(
          "Error",
          response.message ?? "Could not delete maintenance",
        );
      })();
    },
    [appliedSearch, load, page.pageNumber, records.length],
  );

  const onView = useCallback((item: ProcessHeaderGetRequest) => {
    showInfoAlert(
      "View",
      `Pending implementation for ${item.processNumber || item.name}`,
    );
  }, []);

  const onEdit = useCallback((item: ProcessHeaderGetRequest) => {
    showInfoAlert(
      "Edit",
      `Pending implementation for ${item.processNumber || item.name}`,
    );
  }, []);

  const onAddDetail = useCallback((item: ProcessHeaderGetRequest) => {
    const normalizedType = (item.processType || "").trim().toUpperCase();
    const routes: Record<string, string> = {
      RETA: "/maintenances/detail",
      PART: "/maintenances/parts",
      TALL: "/maintenances/detail",
      INSU: "/maintenances/insurance",
    };

    const targetRoute = routes[normalizedType];
    if (!targetRoute) {
      showInfoAlert(
        "Tipo no soportado",
        `Tipo de proceso no reconocido: ${item.processType || "N/A"}`,
      );
      return;
    }

    router.push(`${targetRoute}/${item.id}` as never);
  }, [router]);

  const onApplySearch = useCallback(() => {
    const nextSearch = searchText.trim();
    setAppliedSearch(nextSearch);
    void load({ pageNumber: 1, globalSearch: nextSearch });
  }, [load, searchText]);

  const onClearSearch = useCallback(() => {
    setSearchText("");
    setAppliedSearch("");
    void load({ pageNumber: 1, globalSearch: "" });
  }, [load]);

  const formatAmount = (value?: number | null) => {
    const amount = Number(value ?? 0);
    if (!Number.isFinite(amount)) {
      return "0.00";
    }

    return amount.toFixed(2);
  };

  const formatDateTime = (value?: Date | string | null) => {
    if (!value) {
      return "-";
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return "-";
    }

    return parsed.toLocaleString();
  };

  const subtitle = useMemo(
    () =>
      `${page.totalCount || 0} records • Page ${page.pageNumber || 1} of ${page.totalPages || 1}`,
    [page.pageNumber, page.totalCount, page.totalPages],
  );

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.pageTitle}>Maintenances</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>
        <Pressable onPress={() => router.push("/maintenances/add" as never)}>
          <Text style={s.textAction}>+ New</Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar por cualquier campo"
          style={[s.searchInput, { marginHorizontal: 0, marginBottom: 0 }]}
          returnKeyType="search"
          onSubmitEditing={onApplySearch}
        />

        <View style={{ flexDirection: "row", gap: 16 }}>
          <Pressable onPress={onApplySearch}>
            <Text style={s.textAction}>Search</Text>
          </Pressable>
          <Pressable onPress={onClearSearch}>
            <Text style={s.textAction}>Clear</Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View style={s.separator} />}
          ListEmptyComponent={
            <Text style={s.empty}>No maintenance records found</Text>
          }
          renderItem={({ item }) => {
            const isFuel = item.processType === "FUEL";
            const typeMeta = getProcessTypeMeta(item.processType);

            return (
              <View style={s.listItem}>
                <Text style={s.listTitle}>
                  {item.processNumber || item.name}
                </Text>
                {item.name ? (
                  <Text style={s.listMeta}>Name: {item.name}</Text>
                ) : null}
                {item.vehicleName ? (
                  <Text style={s.listMeta}>Vehicle: {item.vehicleName}</Text>
                ) : null}
                <View
                  style={{
                    marginTop: 6,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Ionicons
                    name={typeMeta.icon}
                    size={16}
                    color={typeMeta.color}
                  />
                  <Text style={[s.listMeta, { marginTop: 0 }]}>
                    Type: {typeMeta.label} ({item.processType || "N/A"})
                  </Text>
                </View>
                {item.tradeName ? (
                  <Text style={s.listMeta}>Trade: {item.tradeName}</Text>
                ) : null}
                <Text style={s.listMeta}>
                  Total: {formatAmount(item.totalAmount)}
                </Text>
                <Text style={s.listMeta}>
                  Created: {formatDateTime(item.createdDate)}
                </Text>

                <View style={s.listActions}>
                  {!isFuel ? (
                    <>
                      <Pressable
                        style={s.iconActionButton}
                        accessibilityRole="button"
                        accessibilityLabel="View maintenance"
                        onPress={() => onView(item)}
                      >
                        <Ionicons name="eye-outline" size={18} color="#2563EB" />
                      </Pressable>
                      <Pressable
                        style={s.iconActionButton}
                        accessibilityRole="button"
                        accessibilityLabel="Edit maintenance"
                        onPress={() => onEdit(item)}
                      >
                        <Ionicons name="create-outline" size={18} color="#2563EB" />
                      </Pressable>
                      <Pressable
                        style={s.iconActionButton}
                        accessibilityRole="button"
                        accessibilityLabel="Add maintenance detail"
                        onPress={() => onAddDetail(item)}
                      >
                        <Ionicons name="add-circle-outline" size={18} color="#2563EB" />
                      </Pressable>
                    </>
                  ) : null}

                  <Pressable
                    style={[s.iconActionButton, s.iconActionButtonDanger]}
                    accessibilityRole="button"
                    accessibilityLabel="Delete maintenance"
                    onPress={() => onDelete(item)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#B91C1C" />
                  </Pressable>
                </View>
              </View>
            );
          }}
          ListFooterComponent={
            <View style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 16 }}
              >
                <Pressable
                  disabled={!page.hasPreviousPage}
                  onPress={() =>
                    void load({
                      pageNumber: Math.max(1, (page.pageNumber || 1) - 1),
                      globalSearch: appliedSearch,
                    })
                  }
                >
                  <Text
                    style={[
                      s.textAction,
                      { opacity: page.hasPreviousPage ? 1 : 0.4 },
                    ]}
                  >
                    Previous
                  </Text>
                </Pressable>

                <Text style={s.pageSubtitle}>
                  {page.pageNumber || 1} / {page.totalPages || 1}
                </Text>

                <Pressable
                  disabled={!page.hasNextPage}
                  onPress={() =>
                    void load({
                      pageNumber: (page.pageNumber || 1) + 1,
                      globalSearch: appliedSearch,
                    })
                  }
                >
                  <Text
                    style={[
                      s.textAction,
                      { opacity: page.hasNextPage ? 1 : 0.4 },
                    ]}
                  >
                    Next
                  </Text>
                </Pressable>
              </View>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() =>
                void load({
                  isRefresh: true,
                  pageNumber: page.pageNumber,
                  globalSearch: appliedSearch,
                })
              }
            />
          }
        />
      )}

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/dashboard"
      />
    </SafeAreaView>
  );
}
