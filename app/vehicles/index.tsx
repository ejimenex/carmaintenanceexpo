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

  const subtitle = useMemo(
    () => `${totalCount || list.length} registered`,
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

        <View style={{ flex: 1 }}>
          <Text style={s.listTitle}>{item.name}</Text>
          <Text style={s.listMeta}>{item.plateNumber}</Text>
          <Text style={s.listMeta}>{item.brand || "-"}</Text>
          <Text style={s.listMeta}>{item.vehicleType || "-"}</Text>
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
      <View style={s.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.pageTitle}>{t("vehicles.title")}</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>
        <Pressable onPress={() => router.push("/vehicles/add" as never)}>
          <Text style={s.textAction}>{t("vehicles.newAction")}</Text>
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

const localStyles = StyleSheet.create({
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
