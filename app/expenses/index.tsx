import AppFooterComponent from "@/components/AppFooterComponent";
import { expensesStyles as s } from "@/components/expenses/expensesStyles";
import { Ionicons } from "@expo/vector-icons";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { ExpenseDto, expenseService } from "@/services/expenseService";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  Text,
  View,
} from "react-native";

export default function ExpensesListScreen() {
  const router = useRouter();
  const [list, setList] = useState<ExpenseDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const subtitle = useMemo(
    () => `${totalCount || list.length} registrados`,
    [list.length, totalCount],
  );

  const load = useCallback(async (targetPage = 1, append = false, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await expenseService.getPaged(targetPage, 10);
      if (response.success) {
        const incomingItems = response.data.items ?? [];
        setList((prev) => (append ? [...prev, ...incomingItems] : incomingItems));
        setPage(targetPage);
        setTotalPages(response.data.totalPages || 1);
        setTotalCount(response.data.totalCount || incomingItems.length);
      } else {
        showErrorAlert("Error", response.message ?? "No se pudieron cargar los gastos");
      }
    } catch {
      showErrorAlert("Error", "No se pudieron cargar los gastos");
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, []);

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

  const onDelete = (item: ExpenseDto) => {
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Eliminar gasto",
        "Deseas eliminar este gasto?",
        { confirmText: "Eliminar", cancelText: "Cancelar" },
      );

      if (!confirmed) {
        return;
      }

      const response = await expenseService.delete(item.id);
      if (response.success) {
        showSuccessAlert("Exito", "Gasto eliminado correctamente");
        await load(1, false);
      } else {
        showErrorAlert("Error", response.message ?? "No se pudo eliminar el gasto");
      }
    })();
  };

  const renderItem = ({ item }: { item: ExpenseDto }) => {
    const itemDate = new Date(item.rowDate);
    const dateLabel = Number.isNaN(itemDate.getTime())
      ? item.rowDate
      : itemDate.toLocaleDateString();

    return (
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={s.itemTitle}>{item.expenseTypeName ?? "Tipo no definido"}</Text>
            <Text style={s.itemMeta}>{dateLabel}</Text>
            {item.note ? <Text style={s.itemMeta}>{item.note}</Text> : null}
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={() => router.push(`/expenses/edit/${item.id}` as never)}
              style={s.iconActionButton}
              accessibilityRole="button"
              accessibilityLabel="Editar gasto"
            >
              <Ionicons name="create-outline" size={18} color="#2563EB" />
            </Pressable>
            <Pressable
              onPress={() => onDelete(item)}
              style={s.iconActionButton}
              accessibilityRole="button"
              accessibilityLabel="Eliminar gasto"
            >
              <Ionicons name="trash-outline" size={18} color="#B91C1C" />
            </Pressable>
          </View>
        </View>
        <Text style={s.itemAmount}>${item.cost.toFixed(2)}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.pageHeader}>
        <View style={s.pageHeaderText}>
          <Text style={s.eyebrow}>Finanzas</Text>
          <Text style={s.pageTitle}>Gastos</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>
        <Pressable onPress={() => router.push("/expenses/add" as never)}>
          <Text style={s.textAction}>+ Nuevo</Text>
        </Pressable>
      </View>

      {loading && list.length === 0 ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          style={s.list}
          contentContainerStyle={s.listContent}
          ItemSeparatorComponent={() => <View style={s.separator} />}
          ListEmptyComponent={
            <Text style={s.empty}>Aun no hay gastos registrados.</Text>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={{ paddingVertical: 16 }} />
            ) : (
              <Text style={s.empty}>Pagina {page} de {totalPages}</Text>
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
