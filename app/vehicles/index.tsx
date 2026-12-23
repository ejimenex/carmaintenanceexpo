import AppFooterComponent from "@/components/AppFooterComponent";
import { vehicleStyles as s } from "@/components/vehicles/vehicleStyles";
import { useI18n } from "@/contexts/I18nContext";
import { Ionicons } from "@expo/vector-icons";
import { vehicleService, VehicleGetRequest } from "@/services/vehicleService";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function VehiclesListScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const [list, setList] = useState<VehicleGetRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const count = useMemo(
    () => totalCount || list.length,
    [list.length, totalCount],
  );

  const load = useCallback(
    async (targetPage = 1, append = false, isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await vehicleService.getVehiclePaged(targetPage, search);

        if (response.success) {
          const incomingItems = response.data.items ?? [];
          setList((prev) =>
            append ? [...prev, ...incomingItems] : incomingItems,
          );
          setPage(targetPage);
          setTotalPages(response.data.totalPages || 1);
          setTotalCount(response.data.totalCount || incomingItems.length);
        } else {
          showErrorAlert("Error", response.message ?? "Could not load vehicles");
        }
      } catch {
        showErrorAlert("Error", "Could not load vehicles");
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [search],
  );

  const loadNextPage = useCallback(async () => {
    if (loading || loadingMore || page >= totalPages) {
      return;
    }
    await load(page + 1, true);
  }, [load, loading, loadingMore, page, totalPages]);

  useFocusEffect(
    useCallback(() => {
      void load(1, false);
    }, [load]),
  );

  const onDelete = (item: VehicleGetRequest) => {
    void (async () => {
      const confirmed = await showConfirmAlert(
        t("vehicles.deleteVehicle"),
        t("vehicles.deleteQuestion", { name: item.name }),
        { confirmText: t("notifications.delete"), cancelText: t("common.cancel") },
      );

      if (!confirmed) {
        return;
      }

      const response = await vehicleService.deleteVehicle(item.id);
      if (response.success) {
        showSuccessAlert("Success", "Vehicle deleted successfully");
        await load(1, false);
      } else {
        showErrorAlert("Error", response.message ?? "Could not delete vehicle");
      }
    })();
  };

  const renderItem = ({ item }: { item: VehicleGetRequest }) => {
    const thumbnailUri = item.imageUrl || item.image;

    return (
    <View style={s.listItem}>
      <Pressable
        style={localStyles.row}
        onPress={() => router.push(`/vehicles/detail/${item.id}` as never)}
      >
        <View style={localStyles.thumbnail}>
          {thumbnailUri ? (
            <Image source={{ uri: thumbnailUri }} style={localStyles.thumbnailImage} />
          ) : (
            <Ionicons name="car-sport-outline" size={26} color="#93A19D" />
          )}
        </View>

        <View style={localStyles.info}>
          <Text style={s.listTitle} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={localStyles.plateChip}>
            <Text style={localStyles.plateText}>{item.plateNumber}</Text>
          </View>
          <Text style={localStyles.metaLine} numberOfLines={1}>
            {[item.brand, item.vehicleType].filter(Boolean).join(" · ") || "-"}
          </Text>
        </View>

        <View
          style={localStyles.mileageBadge}
          accessibilityLabel={`${t("vehicles.mileage")}: ${formatMileage(item.mileage)} ${mileageUnit(item.unitType)}`}
        >
          <Ionicons name="speedometer-outline" size={14} color="#C2410C" />
          <Text style={localStyles.mileageValue}>{formatMileage(item.mileage)}</Text>
          <Text style={localStyles.mileageUnit}>{mileageUnit(item.unitType)}</Text>
        </View>
      </Pressable>

      <View style={s.listActions}>
        <Pressable
          style={s.iconActionButton}
          accessibilityRole="button"
          accessibilityLabel={t("vehicles.view")}
          onPress={() => router.push(`/vehicles/detail/${item.id}` as never)}
        >
          <Ionicons name="eye-outline" size={18} color="#2563EB" />
        </Pressable>
        <Pressable
          style={s.iconActionButton}
          accessibilityRole="button"
          accessibilityLabel={t("vehicles.edit")}
          onPress={() => router.push(`/vehicles/edit/${item.id}` as never)}
        >
          <Ionicons name="create-outline" size={18} color="#2563EB" />
        </Pressable>
        <Pressable
          style={s.iconActionButton}
          accessibilityRole="button"
          accessibilityLabel={t("vehicles.fuel")}
          onPress={() => router.push(`/vehicles/fuel/list/${item.id}` as never)}
        >
          <Ionicons name="water-outline" size={18} color="#2563EB" />
        </Pressable>
        <Pressable
          style={s.iconActionButton}
          accessibilityRole="button"
          accessibilityLabel={t("vehicles.history")}
          onPress={() => router.push(`/vehicles/history/${item.id}` as never)}
        >
          <Ionicons name="time-outline" size={18} color="#2563EB" />
        </Pressable>
        <Pressable
          style={s.iconActionButton}
          accessibilityRole="button"
          accessibilityLabel={t("vehicles.dashboard")}
          onPress={() => router.push(`/vehicles/dashboard/${item.id}` as never)}
        >
          <Ionicons name="stats-chart-outline" size={18} color="#2563EB" />
        </Pressable>
        <Pressable
          style={[s.iconActionButton, s.iconActionButtonDanger]}
          accessibilityRole="button"
          accessibilityLabel={t("notifications.delete")}
          onPress={() => onDelete(item)}
        >
          <Ionicons name="trash-outline" size={18} color="#B91C1C" />
        </Pressable>
      </View>
    </View>
    );
  };

  const listHeader = (
    <>
      <View style={localStyles.header}>
        <View style={localStyles.headerTitleRow}>
          <Text style={localStyles.headerTitle}>{t("vehicles.title")}</Text>
          <View style={localStyles.countPill}>
            <Text style={localStyles.countText}>{count}</Text>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [
            localStyles.newButton,
            pressed && localStyles.newButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("vehicles.newTitle")}
          onPress={() => router.push("/vehicles/add" as never)}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={localStyles.newButtonText}>
            {t("vehicles.newAction").replace("+", "").trim()}
          </Text>
        </Pressable>
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={t("vehicles.searchPlaceholder")}
        style={s.searchInput}
        returnKeyType="search"
        clearButtonMode="while-editing"
        onSubmitEditing={() => void load(1, false)}
      />
    </>
  );

  return (
    <SafeAreaView style={s.screen}>
      {loading && list.length === 0 ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={s.separator} />}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={<Text style={s.empty}>{t("vehicles.noResults")}</Text>}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={{ paddingVertical: 16 }} />
            ) : (
              <Text style={s.footerNote}>
                {t("vehicles.pageOf", { page, total: totalPages })}
              </Text>
            )
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void load(1, false, true)}
            />
          }
          onEndReachedThreshold={0.35}
          onEndReached={() => void loadNextPage()}
          keyboardShouldPersistTaps="handled"
        />
      )}

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/"
      />
    </SafeAreaView>
  );
}

const formatMileage = (value?: number | null): string =>
  value === undefined || value === null || !Number.isFinite(value)
    ? "—"
    : Math.round(value).toLocaleString();

const mileageUnit = (unitType?: string): string => {
  const unit = (unitType ?? "").toLowerCase();
  return unit.startsWith("mi") || unit.includes("mile") ? "mi" : "km";
};

const localStyles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    letterSpacing: -0.3,
  },
  countPill: {
    minWidth: 24,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#F1F5F4",
    alignItems: "center",
  },
  countText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4B5563",
  },
  newButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#2563EB",
  },
  newButtonPressed: {
    opacity: 0.85,
  },
  newButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  plateChip: {
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
  },
  plateText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    letterSpacing: 0.8,
  },
  metaLine: {
    fontSize: 13,
    color: "#6B7280",
  },
  mileageBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
  },
  mileageValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#9A3412",
    fontVariant: ["tabular-nums"],
  },
  mileageUnit: {
    fontSize: 11,
    fontWeight: "600",
    color: "#C2410C",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#F1F5F4",
    borderWidth: 1,
    borderColor: "#E6EBEA",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
  },
});
