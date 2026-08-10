import AppFooterComponent from "@/components/AppFooterComponent";
import { vehicleStyles as s } from "@/components/vehicles/vehicleStyles";
import { showErrorAlert } from "@/services/appAlert";
import {
  ProcessHeaderGetRequest,
  translatedProcessHeaderModuleService,
} from "@/services/translatedModulesService";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  Text,
  View,
} from "react-native";

export default function VehicleHistoryScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const vehicleId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [list, setList] = useState<ProcessHeaderGetRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const subtitle = useMemo(() => `${list.length} records`, [list.length]);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!vehicleId) {
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await translatedProcessHeaderModuleService.getByVehicle(
          vehicleId,
        );
        if (response.success) {
          setList(response.data ?? []);
        } else {
          showErrorAlert("Error", response.message ?? "Could not load history");
        }
      } catch {
        showErrorAlert("Error", "Could not load history");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [vehicleId],
  );

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load]),
  );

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

  const formatAmount = (value?: number | null) => {
    const amount = Number(value ?? 0);
    if (!Number.isFinite(amount)) {
      return "0.00";
    }

    return amount.toFixed(2);
  };

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.pageHeader}>
        <View>
          <Text style={s.pageTitle}>Vehicle history</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View style={s.separator} />}
          ListEmptyComponent={<Text style={s.empty}>No history found</Text>}
          renderItem={({ item }) => (
            <View style={s.listItem}>
              <Text style={s.listTitle}>{item.processNumber || item.name}</Text>
              {item.name ? <Text style={s.listMeta}>Name: {item.name}</Text> : null}
              {item.vehicleName ? (
                <Text style={s.listMeta}>Vehicle: {item.vehicleName}</Text>
              ) : null}
              {item.processType ? (
                <Text style={s.listMeta}>Type: {item.processType}</Text>
              ) : null}
              {item.tradeName ? (
                <Text style={s.listMeta}>Trade: {item.tradeName}</Text>
              ) : null}
              <Text style={s.listMeta}>
                Total: {formatAmount(item.totalAmount)}
              </Text>
              <Text style={s.listMeta}>
                Created: {formatDateTime(item.createdDate)}
              </Text>
              {item.startDate ? (
                <Text style={s.listMeta}>Start: {formatDateTime(item.startDate)}</Text>
              ) : null}
              {item.endDate ? (
                <Text style={s.listMeta}>End: {formatDateTime(item.endDate)}</Text>
              ) : null}
              {item.notes ? <Text style={s.listMeta}>{item.notes}</Text> : null}
            </View>
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void load(true)}
            />
          }
        />
      )}

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/vehicles"
      />
    </SafeAreaView>
  );
}
