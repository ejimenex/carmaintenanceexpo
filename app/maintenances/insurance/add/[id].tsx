import { colors } from "@/app/files/FormControls";
import {
  DateFieldRow,
  SectionCard,
  SectionLabel,
  SelectFieldRow,
  TextFieldRow,
} from "@/app/files/FormControlsV2";
import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import {
  Catalog,
  ProcessInsuranceDetail,
  translatedCatalogModuleService,
  translatedProcessInsuranceDetailModuleService,
} from "@/services/translatedModulesService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

type Option = { label: string; value: string };

type InsuranceForm = {
  policyNumber: string;
  coverageStartDate: string;
  coverageEndDate: string;
  amount: string;
  currency: string;
};

const INITIAL_FORM: InsuranceForm = {
  policyNumber: "",
  coverageStartDate: "",
  coverageEndDate: "",
  amount: "",
  currency: "",
};

function parseDateOrNull(value: string): Date | null {
  if (!value) {
    return null;
  }
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatLocalDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toUtcMidnight(dateOnly: string): Date {
  const [year, month, day] = dateOnly.split("-").map(Number);
  return new Date(Date.UTC(year, (month || 1) - 1, day || 1));
}

export default function AddInsuranceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const processHeaderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [values, setValues] = useState<InsuranceForm>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [currencyOptions, setCurrencyOptions] = useState<Option[]>([]);

  useEffect(() => {
    void loadCatalogs();
  }, []);

  async function loadCatalogs() {
    setCatalogLoading(true);
    try {
      const response = await translatedCatalogModuleService.getCurrency();
      if (response.success) {
        const list = (response.data ?? [])
          .map((item: Catalog) => ({
            label: item.name,
            value: item.code ?? item.id ?? "",
          }))
          .filter((item) => item.value);
        setCurrencyOptions(list);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudieron cargar las monedas",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudieron cargar las monedas");
    } finally {
      setCatalogLoading(false);
    }
  }

  const errors = useMemo(() => {
    const next: Partial<Record<keyof InsuranceForm, string>> = {};

    if (!processHeaderId) {
      return next;
    }

    if (!values.policyNumber.trim()) {
      next.policyNumber = "El número de póliza es obligatorio";
    }

    if (!values.coverageStartDate) {
      next.coverageStartDate = "La fecha de inicio es obligatoria";
    }

    if (!values.coverageEndDate) {
      next.coverageEndDate = "La fecha de fin es obligatoria";
    }

    if (
      values.coverageStartDate &&
      values.coverageEndDate &&
      values.coverageEndDate < values.coverageStartDate
    ) {
      next.coverageEndDate =
        "La fecha de fin debe ser posterior a la fecha de inicio";
    }

    const amountValue = Number(values.amount);
    if (!values.amount || !Number.isFinite(amountValue) || amountValue <= 0) {
      next.amount = "El monto debe ser mayor a 0";
    }

    if (!values.currency) {
      next.currency = "La moneda es obligatoria";
    }

    return next;
  }, [processHeaderId, values]);

  const disableSave =
    saving ||
    catalogLoading ||
    Object.keys(errors).length > 0 ||
    !processHeaderId;

  async function onSave() {
    if (disableSave || !processHeaderId) {
      showErrorAlert("Validación", "Completa los campos obligatorios");
      return;
    }

    setSaving(true);
    try {
      const payload: ProcessInsuranceDetail = {
        id: null,
        processHeaderId,
        policyNumber: values.policyNumber.trim(),
        coverageStartDate: toUtcMidnight(values.coverageStartDate),
        coverageEndDate: toUtcMidnight(values.coverageEndDate),
        amount: Number(values.amount),
        InsuranceAmount: null,
        currency: values.currency,
      };

      const response =
        await translatedProcessInsuranceDetailModuleService.create(payload);
      if (response.success) {
        showSuccessAlert("Éxito", "Póliza de seguro creada correctamente");
        router.replace(`/maintenances/insurance/${processHeaderId}` as never);
        return;
      }

      showErrorAlert(
        "Error",
        response.message ?? "No se pudo crear la póliza",
      );
    } catch {
      showErrorAlert("Error", "No se pudo crear la póliza");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Nueva póliza de seguro</Text>
          <Text style={styles.subtitle}>
            Registra la cobertura y el monto asegurado del proceso.
          </Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>Detalles de la póliza</SectionLabel>
          <SectionCard>
            <TextFieldRow
              label="Número de póliza"
              required
              value={values.policyNumber}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, policyNumber: text }))
              }
              placeholder="Ej: 8278934"
              error={errors.policyNumber}
            />

            <DateFieldRow
              label="Inicio de cobertura"
              mode="date"
              required
              value={parseDateOrNull(values.coverageStartDate)}
              onChange={(date) =>
                setValues((prev) => ({
                  ...prev,
                  coverageStartDate: formatLocalDateOnly(date),
                }))
              }
              placeholder="Seleccionar fecha"
              error={errors.coverageStartDate}
            />

            <DateFieldRow
              label="Fin de cobertura"
              mode="date"
              required
              value={parseDateOrNull(values.coverageEndDate)}
              onChange={(date) =>
                setValues((prev) => ({
                  ...prev,
                  coverageEndDate: formatLocalDateOnly(date),
                }))
              }
              placeholder="Seleccionar fecha"
              error={errors.coverageEndDate}
            />

            <TextFieldRow
              label="Monto asegurado"
              required
              value={values.amount}
              onChangeText={(text) =>
                setValues((prev) => ({
                  ...prev,
                  amount: text.replace(/[^0-9.]/g, ""),
                }))
              }
              keyboardType="decimal-pad"
              placeholder="0.00"
              suffix="$"
              error={errors.amount}
            />

            <SelectFieldRow
              label="Moneda"
              required
              value={values.currency}
              options={currencyOptions}
              onChange={(value) =>
                setValues((prev) => ({ ...prev, currency: value }))
              }
              placeholder="Seleccionar moneda"
              loading={catalogLoading && currencyOptions.length === 0}
              error={errors.currency}
              last
            />
          </SectionCard>
        </View>
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText="Guardar"
        saveButtonDisabled={disableSave}
        saveButtonLoading={saving}
        customBackRoute={
          processHeaderId
            ? `/maintenances/insurance/${processHeaderId}`
            : "/maintenances"
        }
        onSave={() => void onSave()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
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
