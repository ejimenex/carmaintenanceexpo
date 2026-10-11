import { colors, FormButton } from "@/app/files/FormControls";
import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert } from "@/services/appAlert";
import {
  translatedProcessHeaderModuleService,
  translatedWorkshopModuleService,
} from "@/services/translatedModulesService";
import { vehicleService } from "@/services/vehicleService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ProcessTypeMeta = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  detailRoute?: string;
};

const PROCESS_TYPE_META: Record<string, ProcessTypeMeta> = {
  RETA: { label: "Taller", icon: "car-sport-outline", color: "#7C3AED", detailRoute: "/maintenances/detail" },
  TALL: { label: "Taller", icon: "car-sport-outline", color: "#7C3AED", detailRoute: "/maintenances/detail" },
  PART: { label: "Repuestos", icon: "build-outline", color: "#D97706", detailRoute: "/maintenances/parts" },
  INSU: { label: "Seguro", icon: "shield-checkmark-outline", color: "#2563EB", detailRoute: "/maintenances/insurance" },
  FUEL: { label: "Combustible", icon: "water-outline", color: "#0891B2" },
  TAXE: { label: "Impuestos", icon: "receipt-outline", color: "#DC2626", detailRoute: "/maintenances/taxes" },
};

function getProcessTypeMeta(processType?: string | null): ProcessTypeMeta {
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

function formatDateTime(value?: Date | string | null): string {
  if (!value) {
    return "N/A";
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "N/A" : parsed.toLocaleString();
}

type ProcessHeaderByIdApi = {
  id: string;
  name?: string | null;
  vehicleId?: string | null;
  processType?: string | null;
  processNumber?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  note?: string | null;
  tradeId?: string | null;
  mileage?: number | null;
  createdAt?: string | null;
};

export default function ViewMaintenanceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const maintenanceId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [item, setItem] = useState<ProcessHeaderByIdApi | null>(null);
  const [vehicleName, setVehicleName] = useState<string | null>(null);
  const [tradeName, setTradeName] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, [maintenanceId]);

  async function load() {
    if (!maintenanceId) {
      return;
    }

    setLoading(true);
    try {
      const response = await translatedProcessHeaderModuleService.getById(
        maintenanceId,
      );
      if (response.success && response.data) {
        const detail = response.data as unknown as ProcessHeaderByIdApi;
        setItem(detail);
        void loadNames(detail.vehicleId, detail.tradeId);
      } else {
        showErrorAlert("Error", response.message ?? "Maintenance not found");
      }
    } catch {
      showErrorAlert("Error", "Could not load maintenance");
    } finally {
      setLoading(false);
    }
  }

  async function loadNames(
    vehicleId?: string | null,
    tradeId?: string | null,
  ) {
    if (vehicleId) {
      try {
        const response = await vehicleService.getByIdVehicle(vehicleId);
        if (response.success && response.data) {
          setVehicleName(response.data.name);
        }
      } catch {
        // Keep the "N/A" fallback if the vehicle lookup fails.
      }
    }

    if (tradeId) {
      try {
        const response = await translatedWorkshopModuleService.getById(
          tradeId,
        );
        if (response.success && response.data) {
          setTradeName(response.data.name);
        }
      } catch {
        // Keep the "N/A" fallback if the trade lookup fails.
      }
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  const typeMeta = getProcessTypeMeta(item?.processType);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Detalle del mantenimiento</Text>
          <Text style={styles.subtitle}>
            Informacion general del proceso registrado.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: `${typeMeta.color}1A` }]}>
            <Ionicons name={typeMeta.icon} size={26} color={typeMeta.color} />
          </View>
          <Text style={styles.processNumber}>
            {item?.processNumber || item?.name || "N/A"}
          </Text>
          <Text style={styles.typeLabel}>{typeMeta.label}</Text>

          <View style={styles.rowsWrap}>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Nombre</Text>
              <Text style={styles.rowValue}>{item?.name || "N/A"}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Vehiculo</Text>
              <Text style={styles.rowValue}>{vehicleName || "N/A"}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Taller</Text>
              <Text style={styles.rowValue}>{tradeName || "N/A"}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Kilometraje</Text>
              <Text style={styles.rowValue}>
                {item?.mileage !== undefined && item?.mileage !== null
                  ? `${item.mileage} km`
                  : "N/A"}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Inicio</Text>
              <Text style={styles.rowValue}>{formatDateTime(item?.startDate)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Fin</Text>
              <Text style={styles.rowValue}>{formatDateTime(item?.endDate)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Creado</Text>
              <Text style={styles.rowValue}>{formatDateTime(item?.createdAt)}</Text>
            </View>
            {item?.note ? (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Notas</Text>
                <Text style={styles.rowValue}>{item.note}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.actionsWrap}>
          {maintenanceId ? (
            <FormButton
              label="Editar mantenimiento"
              icon="✎"
              variant="secondary"
              onPress={() =>
                router.push(`/maintenances/edit/${maintenanceId}` as never)
              }
            />
          ) : null}

          {typeMeta.detailRoute && maintenanceId ? (
            <FormButton
              label={`Ver detalle de ${typeMeta.label.toLowerCase()}`}
              icon="→"
              onPress={() =>
                router.push(`${typeMeta.detailRoute}/${maintenanceId}` as never)
              }
            />
          ) : null}
        </View>
      </ScrollView>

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
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 20,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13.5,
    color: colors.inkMuted,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 20,
    alignItems: "center",
    gap: 4,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  processNumber: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.ink,
  },
  typeLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.inkMuted,
    marginBottom: 6,
  },
  rowsWrap: {
    width: "100%",
    gap: 10,
    marginTop: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderTopWidth: 1,
    borderTopColor: "#EEF1F0",
    paddingTop: 10,
    gap: 12,
  },
  rowLabel: {
    fontSize: 13,
    color: colors.inkMuted,
    fontWeight: "600",
  },
  rowValue: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    fontWeight: "700",
    textAlign: "right",
  },
  actionsWrap: {
    gap: 10,
  },
});
