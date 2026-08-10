import { FormButton, FormInput, FormSelect } from "@/app/files/FormControls";
import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import {
  Catalog,
  MaintenancePartDto,
  translatedCatalogModuleService,
  translatedMaintenancePartModuleService,
} from "@/services/translatedModulesService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Option = { label: string; value: string };

type PartDraft = {
  name: string;
  quantity: string;
  unitOfMeasure: string;
  cost: string;
};

type PartRow = MaintenancePartDto & { key: string };

const INITIAL_DRAFT: PartDraft = {
  name: "",
  quantity: "",
  unitOfMeasure: "",
  cost: "",
};

export default function AddMaintenancePartsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const processHeaderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [catalogLoading, setCatalogLoading] = useState(false);
  const [unitOfMeasureOptions, setUnitOfMeasureOptions] = useState<Option[]>(
    [],
  );

  const [draft, setDraft] = useState<PartDraft>(INITIAL_DRAFT);
  const [draftError, setDraftError] = useState("");
  const [parts, setParts] = useState<PartRow[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadCatalogs();
  }, []);

  async function loadCatalogs() {
    setCatalogLoading(true);
    try {
      const response = await translatedCatalogModuleService.getUnitOfMeasure();
      if (response.success) {
        const list = (response.data ?? [])
          .map((item: Catalog) => ({
            label: item.name,
            value: item.id ?? item.code,
          }))
          .filter((item) => item.value);
        setUnitOfMeasureOptions(list);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudieron cargar las unidades de medida",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudieron cargar las unidades de medida");
    } finally {
      setCatalogLoading(false);
    }
  }

  const unitLabelById = useMemo(
    () => new Map(unitOfMeasureOptions.map((item) => [item.value, item.label])),
    [unitOfMeasureOptions],
  );

  const totalCost = useMemo(
    () => parts.reduce((total, part) => total + part.quantity * part.cost, 0),
    [parts],
  );

  function pushPart() {
    const name = draft.name.trim();
    const quantity = Number(draft.quantity);
    const cost = Number(draft.cost);

    if (!processHeaderId) {
      setDraftError("Falta el id del mantenimiento");
      return;
    }

    if (!name) {
      setDraftError("El nombre es obligatorio");
      return;
    }

    if (!draft.unitOfMeasure) {
      setDraftError("La unidad de medida es obligatoria");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setDraftError("La cantidad debe ser mayor a 0");
      return;
    }

    if (!Number.isFinite(cost) || cost < 0) {
      setDraftError("El costo debe ser un numero valido");
      return;
    }

    setParts((prev) => [
      ...prev,
      {
        key: `${Date.now()}-${prev.length}`,
        name,
        quantity,
        unitOfMeasure: draft.unitOfMeasure,
        cost,
        processHeaderId,
      },
    ]);
    setDraft(INITIAL_DRAFT);
    setDraftError("");
  }

  function removePart(key: string) {
    setParts((prev) => prev.filter((part) => part.key !== key));
  }

  async function onSave() {
    if (!processHeaderId) {
      showErrorAlert("Error", "Falta el id del mantenimiento");
      return;
    }

    if (parts.length === 0) {
      showErrorAlert("Validacion", "Agrega al menos un repuesto a la lista");
      return;
    }

    setSaving(true);
    try {
      const payload: MaintenancePartDto[] = parts.map(
        ({ key: _key, ...part }) => part,
      );
      const response =
        await translatedMaintenancePartModuleService.createRange(payload);

      if (response.success) {
        showSuccessAlert("Exito", "Repuestos guardados correctamente");
        router.replace(`/maintenances/parts/${processHeaderId}` as never);
        return;
      }

      showErrorAlert(
        "Error",
        response.message ?? "No se pudieron guardar los repuestos",
      );
    } catch {
      showErrorAlert("Error", "No se pudieron guardar los repuestos");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.pageHeader}>
          <Text style={s.eyebrow}>Maintenance part</Text>
          <Text style={s.pageTitle}>Agregar repuestos</Text>
          <Text style={s.pageSubtitle}>
            Agrega los repuestos usados y envialos en conjunto al proceso.
          </Text>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>Nuevo repuesto</Text>
          </View>
          <View style={s.card}>
            <FormInput
              label="Nombre"
              required
              value={draft.name}
              onChangeText={(text) =>
                setDraft((prev) => ({ ...prev, name: text }))
              }
              placeholder="Ej: Filtro de aceite"
            />

            <FormInput
              label="Cantidad"
              required
              value={draft.quantity}
              onChangeText={(text) =>
                setDraft((prev) => ({
                  ...prev,
                  quantity: text.replace(/[^0-9.]/g, ""),
                }))
              }
              keyboardType="decimal-pad"
              placeholder="0"
            />

            <FormSelect
              label="Unidad de medida"
              required
              value={draft.unitOfMeasure}
              options={unitOfMeasureOptions}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, unitOfMeasure: value }))
              }
              placeholder="Seleccionar unidad"
              loading={catalogLoading && unitOfMeasureOptions.length === 0}
            />

            <FormInput
              label="Costo"
              required
              value={draft.cost}
              onChangeText={(text) =>
                setDraft((prev) => ({
                  ...prev,
                  cost: text.replace(/[^0-9.]/g, ""),
                }))
              }
              keyboardType="decimal-pad"
              placeholder="0"
              prefix="$"
            />

            {draftError ? (
              <Text style={styles.errorText}>{draftError}</Text>
            ) : null}

            <FormButton label="Agregar a la lista" onPress={pushPart} icon="＋" />
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>
              Repuestos agregados ({parts.length})
            </Text>
          </View>

          {parts.length === 0 ? (
            <View style={s.card}>
              <Text style={styles.emptyText}>
                Todavia no has agregado repuestos
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {parts.map((part) => (
                <View key={part.key} style={styles.partCard}>
                  <View style={styles.partInfo}>
                    <Text style={styles.partName}>{part.name}</Text>
                    <Text style={styles.partMeta}>
                      {part.quantity}{" "}
                      {unitLabelById.get(part.unitOfMeasure) || ""} x{" "}
                      {part.cost.toFixed(2)} ={" "}
                      {(part.quantity * part.cost).toFixed(2)}
                    </Text>
                  </View>
                  <Pressable onPress={() => removePart(part.key)}>
                    <Text style={styles.removeText}>Eliminar</Text>
                  </Pressable>
                </View>
              ))}

              <View style={styles.totalWrap}>
                <Text style={styles.totalLabel}>Total repuestos</Text>
                <Text style={styles.totalValue}>{totalCost.toFixed(2)}</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText="Guardar"
        saveButtonDisabled={saving || parts.length === 0}
        saveButtonLoading={saving}
        customBackRoute={
          processHeaderId
            ? `/maintenances/parts/${processHeaderId}`
            : "/maintenances"
        }
        onSave={() => void onSave()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: "#B3261E",
    fontSize: 12,
    fontWeight: "700",
  },
  emptyText: {
    color: "#93A19D",
    fontSize: 13,
  },
  list: {
    gap: 8,
  },
  partCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6EBEA",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  partInfo: {
    flex: 1,
  },
  partName: {
    color: "#10201D",
    fontSize: 14,
    fontWeight: "700",
  },
  partMeta: {
    color: "#5B6B67",
    fontSize: 12,
    marginTop: 2,
  },
  removeText: {
    color: "#B3261E",
    fontSize: 12,
    fontWeight: "700",
  },
  totalWrap: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#E6EBEA",
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: "#5B6B67",
    fontSize: 13,
    fontWeight: "700",
  },
  totalValue: {
    color: "#10201D",
    fontSize: 16,
    fontWeight: "800",
  },
});
