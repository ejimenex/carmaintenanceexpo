import AppFooterComponent from "@/components/AppFooterComponent";
import { vehicleStyles as s } from "@/components/vehicles/vehicleStyles";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import {
  vehicleFuelService,
  VehicleFuelListRecord,
} from "@/services/vehicleFuelService";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  Text,
  View,
} from "react-native";

export default function VehicleFuelListScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const vehicleId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [list, setList] = useState<VehicleFuelListRecord[]>([]);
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
        const response = await vehicleFuelService.getByVehicleId(vehicleId);
        if (response.success) {
          setList(response.data ?? []);
        } else {
          showErrorAlert(
            "Error",
            response.message ?? "Could not load fuel records",
          );
        }
      } catch {
        showErrorAlert("Error", "Could not load fuel records");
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

  const onDelete = (item: VehicleFuelListRecord) => {
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Delete fuel record",
        "Do you want to delete this fuel record?",
        { confirmText: "Delete", cancelText: "Cancel" },
      );

      if (!confirmed) {
        return;
      }

      const response = await vehicleFuelService.deleteVehicleFuel(item.id);
      if (response.success) {
        showSuccessAlert("Success", "Fuel record deleted successfully");
        await load(false);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not delete fuel record",
        );
      }
    })();
  };

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.pageTitle}>Fuel records</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>
        <Pressable
          onPress={() => router.push(`/vehicles/fuel/add/${vehicleId}` as never)}
        >
          <Text style={s.textAction}>+ New</Text>
        </Pressable>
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
          ListEmptyComponent={<Text style={s.empty}>No fuel records found</Text>}
          renderItem={({ item }) => (
            <View style={s.listItem}>
              <Text style={s.listTitle}>{item.vehicleName || "Vehicle"}</Text>
              <Text style={s.listMeta}>Fuel type: {item.fuelType || "-"}</Text>
              <Text style={s.listMeta}>Quantity: {item.quantity || 0}</Text>
              <Text style={s.listMeta}>Amount: {item.fuelAmount || 0}</Text>
              <Text style={s.listMeta}>
                Total: {item.currency || "$"} {Number(item.fuelAmount || 0).toFixed(2)}
              </Text>
              {item.date ? (
                <Text style={s.listMeta}>
                  Date: {new Date(item.date).toLocaleDateString()}
                </Text>
              ) : null}
              {item.notes ? <Text style={s.listMeta}>{item.notes}</Text> : null}

              <View style={s.listActions}>
                <Pressable onPress={() => onDelete(item)}>
                  <Text style={[s.link, s.linkDanger]}>Delete</Text>
                </Pressable>
              </View>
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
