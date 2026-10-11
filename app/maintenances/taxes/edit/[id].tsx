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
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Option = { label: string; value: string };

type TaxForm = {
  description: string;
  amount: string;
  currency: string;
};

type TaxByIdApi = {
  id?: string | null;
  description?: string | null;
  amount?: number | null;
  currency?: string | null;
  processHeaderId?: string | null;
  headerId?: string | null;
};

const INITIAL_FORM: TaxForm = {
  description: "",
  amount: "",
  currency: "",
};

export default function EditTaxScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const detailId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [values, setValues] = useState<TaxForm>(INITIAL_FORM);
  const [processHeaderId, setProcessHeaderId] = useState("");
  const [saving, setSaving] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [currencyOptions, setCurrencyOptions] = useState<Option[]>([]);

  useEffect(() => {
    void loadInitial();
  }, [detailId]);

  async function loadInitial() {
    if (!detailId) {
      showErrorAlert("Error", "Falta el id del impuesto");
      return;
    }

    setInitialLoading(true);
    setCatalogLoading(true);
    try {
      const [currencyResponse, detailResponse] = await Promise.all([
        translatedCatalogModuleService.getCurrency(),
        translatedProcessTaxeDetailModuleService.getById(detailId),
      ]);

      if (currencyResponse.success) {
        const list = (currencyResponse.data ?? [])
          .map((item: Catalog) => ({
            label: item.name,
            value: item.code ?? item.id ?? "",
          }))
          .filter((item) => item.value);
        setCurrencyOptions(list);
      } else {
        showErrorAlert(
          "Error",
          currencyResponse.message ?? "No se pudieron cargar las monedas",
        );
      }

      if (!detailResponse.success || !detailResponse.data) {
        showErrorAlert(
          "Error",
          detailResponse.message ?? "No se pudo cargar el impuesto",
        );
        return;
      }

      const detail = detailResponse.data as unknown as TaxByIdApi;
      setProcessHeaderId(detail.processHeaderId ?? detail.headerId ?? "");
      setValues({
        description: detail.description ?? "",
        amount: String(detail.amount ?? 0),
        currency: detail.currency ?? "",
      });
    } catch {
      showErrorAlert("Error", "No se pudo cargar el impuesto");
    } finally {
      setCatalogLoading(false);
      setInitialLoading(false);
    }
  }

  const errors = useMemo(() => {
    const next: Partial<Record<keyof TaxForm, string>> = {};

    if (!detailId) {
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
  }, [detailId, values]);

  const disableSave =
    saving ||
    catalogLoading ||
    initialLoading ||
    Object.keys(errors).length > 0 ||
    !detailId;

  async function onSave() {
    if (disableSave || !detailId) {
      showErrorAlert("Validación", "Completa los campos obligatorios");
      return;
    }

    setSaving(true);
    try {
      const payload: ProcessTaxeDetail = {
        id: detailId,
        processHeaderId,
        description: values.description.trim(),
        amount: Number(values.amount),
        currency: values.currency,
      };

      const response = await translatedProcessTaxeDetailModuleService.update(
        detailId,
        payload,
      );
      if (response.success) {
        showSuccessAlert("Éxito", "Impuesto actualizado correctamente");
        router.replace(`/maintenances/taxes/${processHeaderId}` as never);
        return;
      }

      showErrorAlert(
        "Error",
        response.message ?? "No se pudo actualizar el impuesto",
      );
    } catch {
      showErrorAlert("Error", "No se pudo actualizar el impuesto");
    } finally {
      setSaving(false);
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
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Editar impuesto</Text>
          <Text style={styles.subtitle}>
            Actualiza la descripción y el monto del impuesto.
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
