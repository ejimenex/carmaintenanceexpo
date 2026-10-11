import AppFooterComponent from "@/components/AppFooterComponent";
import { colors } from "@/app/files/FormControls";
import {
  DateFieldRow,
  SectionCard,
  SectionLabel,
  SelectFieldRow,
  TextFieldRow,
} from "@/app/files/FormControlsV2";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import {
  LabelValueDto,
  ProcessHeaderModel,
  translatedProcessHeaderModuleService,
  translatedVehicleModuleService,
  translatedWorkshopModuleService,
} from "@/services/translatedModulesService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ProcessTypeOption = { value: string; label: string };

const PROCESS_TYPE_OPTIONS: ProcessTypeOption[] = [
  { value: "PART", label: "Repuestos" },
  { value: "INSU", label: "Seguro" },
  { value: "FUEL", label: "Combustible" },
  { value: "TALL", label: "Taller" },
  { value: "TAXE", label: "Impuestos" },
  { value: "OTHER", label: "Otros" },
];

type MaintenanceForm = {
  name: string;
  note: string;
  mileage: string;
  processType: string;
  vehicleId: string;
  tradeId: string;
  startDate: string;
  endDate: string;
};

const EMPTY_FORM: MaintenanceForm = {
  name: "",
  note: "",
  mileage: "",
  processType: "",
  vehicleId: "",
  tradeId: "",
  startDate: "",
  endDate: "",
};

function parseDateOrNull(value: string): Date | null {
  if (!value.trim()) {
    return null;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function normalizeOptionalDate(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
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
};

function normalizeApiDate(value?: Date | string | null): string {
  if (!value) {
    return "";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toISOString().split("T")[0];
}

export default function EditMaintenanceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const maintenanceId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [values, setValues] = useState<MaintenanceForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [vehicles, setVehicles] = useState<LabelValueDto[]>([]);
  const [trades, setTrades] = useState<LabelValueDto[]>([]);

  const errors = useMemo(() => {
    const nextErrors: Partial<Record<keyof MaintenanceForm, string>> = {};

    if (!values.name.trim()) {
      nextErrors.name = "Name is required";
    }

    if (!values.processType) {
      nextErrors.processType = "Process type is required";
    }

    if (!values.vehicleId) {
      nextErrors.vehicleId = "Vehicle is required";
    }

    if (!values.tradeId) {
      nextErrors.tradeId = "Trade is required";
    }

    return nextErrors;
  }, [values]);

  const processTypeOptions = useMemo(
    () => PROCESS_TYPE_OPTIONS.map((item) => ({ label: item.label, value: item.value })),
    [],
  );
  const vehicleOptions = useMemo(
    () => vehicles.map((item) => ({ label: item.label, value: item.value })),
    [vehicles],
  );
  const tradeOptions = useMemo(
    () => trades.map((item) => ({ label: item.label, value: item.value })),
    [trades],
  );

  function setDateForField(field: "startDate" | "endDate", date: Date) {
    const normalized = date.toISOString().split("T")[0];
    setValues((prev) => ({
      ...prev,
      [field]: normalized,
    }));
  }

  useEffect(() => {
    void bootstrap();
  }, [maintenanceId]);

  async function bootstrap() {
    await Promise.all([loadCatalogs(), loadMaintenance()]);
    setInitialLoading(false);
  }

  async function loadMaintenance() {
    if (!maintenanceId) {
      showErrorAlert("Error", "Falta el id del mantenimiento");
      return;
    }

    try {
      const response = await translatedProcessHeaderModuleService.getById(
        maintenanceId,
      );
      if (response.success && response.data) {
        const detail = response.data as unknown as ProcessHeaderByIdApi;
        setValues({
          name: detail.name ?? "",
          note: detail.note ?? "",
          mileage:
            detail.mileage !== undefined && detail.mileage !== null
              ? String(detail.mileage)
              : "",
          processType: detail.processType ?? "",
          vehicleId: detail.vehicleId ?? "",
          tradeId: detail.tradeId ?? "",
          startDate: normalizeApiDate(detail.startDate),
          endDate: normalizeApiDate(detail.endDate),
        });
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Maintenance not found",
        );
        router.replace("/maintenances" as never);
      }
    } catch {
      showErrorAlert("Error", "Could not load maintenance");
      router.replace("/maintenances" as never);
    }
  }

  async function loadCatalogs() {
    setCatalogLoading(true);

    try {
      const [vehicleResponse, tradeResponse] = await Promise.all([
        translatedVehicleModuleService.getAllLabelValue(),
        translatedWorkshopModuleService.getAllLabelValue(),
      ]);

      if (vehicleResponse.success) {
        setVehicles(vehicleResponse.data ?? []);
      } else {
        showErrorAlert(
          "Error",
          vehicleResponse.message ?? "Could not load vehicles",
        );
      }

      if (tradeResponse.success) {
        setTrades(tradeResponse.data ?? []);
      } else {
        showErrorAlert(
          "Error",
          tradeResponse.message ?? "Could not load trades",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not load catalogs");
    } finally {
      setCatalogLoading(false);
    }
  }

  async function onSubmit() {
    if (!maintenanceId || Object.keys(errors).length > 0) {
      showErrorAlert("Validation", "Please complete all required fields");
      return;
    }

    setLoading(true);

    try {
      const mileageValue = values.mileage.trim()
        ? Number(values.mileage)
        : null;

      const payload: ProcessHeaderModel = {
        id: maintenanceId,
        name: values.name.trim(),
        note: values.note.trim() || null,
        mileage: mileageValue,
        processType: values.processType,
        startDate: normalizeOptionalDate(values.startDate),
        endDate: normalizeOptionalDate(values.endDate),
        tradeId: values.tradeId,
        vehicleId: values.vehicleId,
      };

      const response = await translatedProcessHeaderModuleService.update(
        maintenanceId,
        payload,
      );

      if (response.success) {
        showSuccessAlert("Success", "Maintenance updated successfully");
        router.replace("/maintenances" as never);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not update maintenance",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not update maintenance");
    } finally {
      setLoading(false);
    }
  }

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Editar mantenimiento</Text>
          <Text style={styles.subtitle}>Actualiza el registro del proceso</Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>General</SectionLabel>
          <SectionCard>
            <TextFieldRow
              label="Name"
              required
              value={values.name}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, name: text }))
              }
              placeholder="Ej: Reparacion de bujias"
              error={errors.name}
            />

            <TextFieldRow
              label="Note"
              value={values.note}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, note: text }))
              }
              placeholder="Notas del mantenimiento"
              multiline
            />

            <TextFieldRow
              label="Mileage"
              suffix="km"
              value={values.mileage}
              onChangeText={(text) =>
                setValues((prev) => ({
                  ...prev,
                  mileage: text.replace(/\D/g, ""),
                }))
              }
              placeholder="0"
              keyboardType="number-pad"
              last
            />
          </SectionCard>
        </View>

        <View style={styles.section}>
          <SectionLabel>Dates (optional)</SectionLabel>
          <SectionCard>
            <DateFieldRow
              label="Start date"
              mode="date"
              value={parseDateOrNull(values.startDate)}
              onChange={(date) => setDateForField("startDate", date)}
              placeholder="Seleccionar fecha"
            />

            <DateFieldRow
              label="End date"
              mode="date"
              value={parseDateOrNull(values.endDate)}
              onChange={(date) => setDateForField("endDate", date)}
              placeholder="Seleccionar fecha"
              last
            />
          </SectionCard>
        </View>

        <View style={styles.section}>
          <SectionLabel>Relations</SectionLabel>
          <SectionCard>
            <SelectFieldRow
              label="Process type"
              required
              value={values.processType}
              options={processTypeOptions}
              onChange={(value) =>
                setValues((prev) => ({ ...prev, processType: value }))
              }
              placeholder="Select process type"
              error={errors.processType}
            />

            <SelectFieldRow
              label="Vehicle"
              required
              value={values.vehicleId}
              options={vehicleOptions}
              onChange={(value) =>
                setValues((prev) => ({ ...prev, vehicleId: value }))
              }
              placeholder="Select vehicle"
              error={errors.vehicleId}
              loading={catalogLoading && vehicleOptions.length === 0}
            />

            <SelectFieldRow
              label="Trade"
              required
              value={values.tradeId}
              options={tradeOptions}
              onChange={(value) =>
                setValues((prev) => ({ ...prev, tradeId: value }))
              }
              placeholder="Select trade"
              error={errors.tradeId}
              loading={catalogLoading && tradeOptions.length === 0}
              last
            />
          </SectionCard>
        </View>
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText="Save"
        saveButtonDisabled={
          Object.keys(errors).length > 0 || loading || catalogLoading
        }
        saveButtonLoading={loading}
        customBackRoute="/maintenances"
        onSave={() => void onSubmit()}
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
  },
  header: {
    marginBottom: 24,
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
  section: {
    marginBottom: 24,
  },
});
