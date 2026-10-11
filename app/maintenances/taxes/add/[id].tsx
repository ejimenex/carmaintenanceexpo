import { colors } from "@/app/files/FormControls";
import {
  SectionCard,
  SectionLabel,
  SelectFieldRow,
  TextFieldRow,
} from "@/app/files/FormControlsV2";
import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import {
  Catalog,
  ProcessTaxeDetail,
  translatedCatalogModuleService,
  translatedProcessTaxeDetailModuleService,
} from "@/services/translatedModulesService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

type Option = { label: string; value: string };

type TaxForm = {
  description: string;
  amount: string;
  currency: string;
};

const INITIAL_FORM: TaxForm = {
  description: "",
  amount: "",
  currency: "",
};

export default function AddTaxScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const processHeaderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [values, setValues] = useState<TaxForm>(INITIAL_FORM);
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
    const next: Partial<Record<keyof TaxForm, string>> = {};

    if (!processHeaderId) {
      return next;
    }

    if (!values.description.trim()) {
      next.description = "La descripción es obligatoria";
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
      const payload: ProcessTaxeDetail = {
        id: null,
        processHeaderId,
        description: values.description.trim(),
        amount: Number(values.amount),
        currency: values.currency,
      };

      const response =
        await translatedProcessTaxeDetailModuleService.create(payload);
      if (response.success) {
        showSuccessAlert("Éxito", "Impuesto creado correctamente");
        router.replace(`/maintenances/taxes/${processHeaderId}` as never);
        return;
      }

      showErrorAlert(
        "Error",
        response.message ?? "No se pudo crear el impuesto",
      );
    } catch {
      showErrorAlert("Error", "No se pudo crear el impuesto");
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
          <Text style={styles.title}>Nuevo impuesto</Text>
          <Text style={styles.subtitle}>
            Registra un impuesto asociado al proceso.
          </Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>Detalles del impuesto</SectionLabel>
          <SectionCard>
            <TextFieldRow
              label="Descripción"
              required
              value={values.description}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, description: text }))
              }
              placeholder="Ej: Impuesto de circulacion"
              multiline
              error={errors.description}
            />

            <TextFieldRow
              label="Monto"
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
            ? `/maintenances/taxes/${processHeaderId}`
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
