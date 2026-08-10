import AppFooterComponent from "@/components/AppFooterComponent";
import { vehicleStyles as s } from "@/components/vehicles/vehicleStyles";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { vehicleService, VehicleGetRequest } from "@/services/vehicleService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  Text,
  View,
} from "react-native";

export default function VehicleDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const vehicleId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [item, setItem] = useState<VehicleGetRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!vehicleId) {
      return;
    }
    void load();
  }, [vehicleId]);

  async function load() {
    if (!vehicleId) {
      return;
    }

    setLoading(true);
    try {
      const response = await vehicleService.getByIdVehicle(vehicleId);
      if (response.success && response.data) {
        setItem(response.data);
      } else {
        showErrorAlert("Error", response.message ?? "Vehicle not found");
        router.replace("/vehicles" as never);
      }
    } catch {
      showErrorAlert("Error", "Could not load vehicle detail");
      router.replace("/vehicles" as never);
    } finally {
      setLoading(false);
    }
  }

  function onDelete() {
    if (!item) {
      return;
    }

    void (async () => {
      const confirmed = await showConfirmAlert(
        "Delete vehicle",
        `Delete ${item.name}?`,
        { confirmText: "Delete", cancelText: "Cancel" },
      );

      if (!confirmed) {
        return;
      }

      const response = await vehicleService.deleteVehicle(item.id);
      if (response.success) {
        showSuccessAlert("Success", "Vehicle deleted successfully");
        router.replace("/vehicles" as never);
      } else {
        showErrorAlert("Error", response.message ?? "Could not delete vehicle");
      }
    })();
  }

  if (loading) {
    return (
      <SafeAreaView style={s.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  if (!item) {
    return (
      <SafeAreaView style={s.centered}>
        <Text>Vehicle not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.card}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="car-sport-outline" size={24} color="#2563EB" />
          <Text style={s.cardTitle}>{item.name}</Text>
        </View>

        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Plate</Text>
          <Text style={s.detailValue}>{item.plateNumber || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Brand</Text>
          <Text style={s.detailValue}>{item.brand || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Vehicle type</Text>
          <Text style={s.detailValue}>{item.vehicleType || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Fuel type</Text>
          <Text style={s.detailValue}>{item.vehicleFuelType || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Motor type</Text>
          <Text style={s.detailValue}>{item.vehicleMotorType || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Model</Text>
          <Text style={s.detailValue}>{item.model || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Year</Text>
          <Text style={s.detailValue}>{item.year || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Mileage</Text>
          <Text style={s.detailValue}>{item.mileage || "-"}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Color</Text>
          <Text style={s.detailValue}>{item.color || "-"}</Text>
        </View>
      </View>

      <View style={[s.pageHeader, { paddingTop: 0 }]}>
        <Pressable onPress={() => router.push(`/vehicles/edit/${item.id}` as never)}>
          <Text style={s.textAction}>Edit</Text>
        </Pressable>
        <Pressable onPress={() => router.push(`/vehicles/fuel/list/${item.id}` as never)}>
          <Text style={s.textAction}>Fuel</Text>
        </Pressable>
        <Pressable onPress={() => router.push(`/vehicles/history/${item.id}` as never)}>
          <Text style={s.textAction}>History</Text>
        </Pressable>
          <Pressable onPress={() => router.push(`/vehicles/dashboard/${item.id}` as never)}>
            <Text style={s.textAction}>Dashboard</Text>
          </Pressable>
        <Pressable onPress={onDelete}>
          <Text style={[s.textAction, { color: "#FF3B30" }]}>Delete</Text>
        </Pressable>
      </View>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/vehicles"
      />
    </SafeAreaView>
  );
}
