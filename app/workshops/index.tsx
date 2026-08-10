import AppFooterComponent from "@/components/AppFooterComponent";
import { workshopStyles as s } from "@/components/workshops/workshopStyles";
import { Ionicons } from "@expo/vector-icons";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { WorkShop, workshopService } from "@/services/workshopService";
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

export default function WorkshopsListScreen() {
  const router = useRouter();
  const [list, setList] = useState<WorkShop[]>([]);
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
        const response = await workshopService.getWorksShopPaged(
          targetPage,
          search,
        );
        if (response.success) {
          const incomingItems = response.data.items ?? [];
          setList((prev) =>
            append ? [...prev, ...incomingItems] : incomingItems,
          );
          setPage(targetPage);
          setTotalPages(response.data.totalPages || 1);
          setTotalCount(response.data.totalCount || incomingItems.length);
        } else {
          showErrorAlert(
            "Error",
            response.message ?? "Could not load workshops",
          );
        }
      } catch {
        showErrorAlert("Error", "Could not load workshops");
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

  const onDelete = (item: WorkShop) => {
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Delete workshop",
        `Delete ${item.name}?`,
        { confirmText: "Delete", cancelText: "Cancel" },
      );

      if (!confirmed) {
        return;
      }

      const response = await workshopService.deleteWorksShop(item.id);
      if (response.success) {
        showSuccessAlert("Success", "Workshop deleted successfully");
        await load(1, false);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not delete workshop",
        );
      }
    })();
  };

  const renderItem = ({ item }: { item: WorkShop }) => (
    <View style={s.listItem}>
      <Pressable
        onPress={() => router.push(`/workshops/detail/${item.id}` as never)}
      >
        <Text style={s.listTitle}>{item.name}</Text>
        {item.address ? <Text style={s.listMeta}>{item.address}</Text> : null}
        {item.phone ? <Text style={s.listMeta}>{item.phone}</Text> : null}
        {item.worksShopTypeName ? (
          <Text style={s.listMeta}>{item.worksShopTypeName}</Text>
        ) : null}
      </Pressable>

      <View style={s.listActions}>
        <Pressable
          style={s.iconActionButton}
          accessibilityRole="button"
          accessibilityLabel="View workshop"
          onPress={() =>
            router.push(`/workshops/detail/${item.id}` as never)
          }
        >
          <Ionicons name="eye-outline" size={18} color="#2563EB" />
        </Pressable>
        <Pressable
          style={s.iconActionButton}
          accessibilityRole="button"
          accessibilityLabel="Edit workshop"
          onPress={() => router.push(`/workshops/edit/${item.id}` as never)}
        >
          <Ionicons name="create-outline" size={18} color="#2563EB" />
        </Pressable>
        <Pressable
          style={[s.iconActionButton, s.iconActionButtonDanger]}
          accessibilityRole="button"
          accessibilityLabel="Delete workshop"
          onPress={() => onDelete(item)}
        >
          <Ionicons name="trash-outline" size={18} color="#B91C1C" />
        </Pressable>
      </View>
    </View>
  );

  const listHeader = (
    <>
      <View style={s.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.pageTitle}>Workshops</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <Pressable onPress={() => router.push("/workshops/nearby" as never)}>
            <Text style={s.textAction}>Near me</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/workshops/add")}>
            <Text style={s.textAction}>+ New</Text>
          </Pressable>
        </View>
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search workshops"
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
          ListEmptyComponent={
            <Text style={s.empty}>No workshops found</Text>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={{ paddingVertical: 16 }} />
            ) : (
              <Text style={s.footerNote}>
                Page {page} of {totalPages}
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
