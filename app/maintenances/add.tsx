import AppFooterComponent from "@/components/AppFooterComponent";
import {
  FormDateTimeField,
  FormInput,
  FormSelect,
} from "@/app/files/FormControls";
import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import {
  LabelValueDto,
  ProcessHeaderModel,
  translatedProcessHeaderModuleService,
  translatedVehicleModuleService,
  translatedWorkshopModuleService,
} from "@/services/translatedModulesService";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, Text, View } from "react-native";

type ProcessTypeOption = {
  value: ProcessHeaderModel["processType"];
  label: string;
};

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
  processType: "PART",
  vehicleId: "",
  tradeId: "",
  startDate: "",
  endDate: "",
};

export default function AddMaintenanceScreen() {
  const router = useRouter();

  const [values, setValues] = useState<MaintenanceForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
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

  function setDateForField(field: "startDate" | "endDate", date: Date) {
    const normalized = date.toISOString().split("T")[0];
    setValues((prev) => ({
      ...prev,
      [field]: normalized,
    }));
  }

  useEffect(() => {
    void loadCatalogs();
  }, []);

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
    if (Object.keys(errors).length > 0) {
      showErrorAlert("Validation", "Please complete all required fields");
      return;
    }

    setLoading(true);

    try {
      const mileageValue = values.mileage.trim()
        ? Number(values.mileage)
        : null;

      const payload: ProcessHeaderModel = {
        name: values.name.trim(),
        note: values.note.trim() || null,
        mileage: mileageValue,
        processType: values.processType,
        startDate: normalizeOptionalDate(values.startDate),
        endDate: normalizeOptionalDate(values.endDate),
        tradeId: values.tradeId,
        vehicleId: values.vehicleId,
      };

      const response =
        await translatedProcessHeaderModuleService.create(payload);

      if (response.success) {
        showSuccessAlert("Success", "Maintenance created successfully");
        router.replace("/maintenances" as never);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not create maintenance",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not create maintenance");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.pageHeader}>
          <Text style={s.eyebrow}>Maintenance</Text>
          <Text style={s.pageTitle}>New Maintenance</Text>
          <Text style={s.pageSubtitle}>Create a process header record</Text>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>General</Text>
          </View>
          <View style={s.card}>
            <FormInput
              label="Name"
              required
              value={values.name}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, name: text }))
              }
              placeholder="Ej: Reparacion de bujias"
              error={errors.name}
            />

            <FormInput
              label="Note"
              value={values.note}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, note: text }))
              }
              placeholder="Notas del mantenimiento"
              multiline
            />

            <FormInput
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
            />
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>Dates (optional)</Text>
          </View>
          <View style={s.card}>
            <FormDateTimeField
              label="Start date"
              mode="date"
              value={parseDateOrNull(values.startDate)}
              onChange={(date) => setDateForField("startDate", date)}
              placeholder="Seleccionar fecha"
            />

            <FormDateTimeField
              label="End date"
              mode="date"
              value={parseDateOrNull(values.endDate)}
              onChange={(date) => setDateForField("endDate", date)}
              placeholder="Seleccionar fecha"
            />
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>Relations</Text>
          </View>
          <View style={s.card}>
            <FormSelect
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

            <FormSelect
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

            <FormSelect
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
            />
          </View>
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
