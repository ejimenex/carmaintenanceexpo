import { colors, FormButton } from "@/app/files/FormControls";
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
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Agregar repuestos</Text>
          <Text style={styles.subtitle}>
            Agrega los repuestos usados y envialos en conjunto al proceso.
          </Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>Nuevo repuesto</SectionLabel>
          <SectionCard>
            <TextFieldRow
              label="Nombre"
              required
              value={draft.name}
              onChangeText={(text) =>
                setDraft((prev) => ({ ...prev, name: text }))
              }
              placeholder="Ej: Filtro de aceite"
            />

            <TextFieldRow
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

            <SelectFieldRow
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

            <TextFieldRow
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
              suffix="$"
              last
            />
          </SectionCard>

          {draftError ? (
            <Text style={styles.errorText}>{draftError}</Text>
          ) : null}

          <View style={styles.addButtonWrap}>
            <FormButton label="Agregar a la lista" onPress={pushPart} icon="＋" />
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>Repuestos agregados ({parts.length})</SectionLabel>

          {parts.length === 0 ? (
            <View style={styles.emptyCard}>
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
    gap: 12,
  },
  addButtonWrap: {
    marginTop: -4,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    color: colors.inkFaint,
    fontSize: 13,
  },
  list: {
    gap: 8,
  },
  partCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  partInfo: {
    flex: 1,
  },
  partName: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "700",
  },
  partMeta: {
    color: colors.inkMuted,
    fontSize: 12,
    marginTop: 2,
  },
  removeText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "700",
  },
  totalWrap: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEF1F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: colors.inkMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  totalValue: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800",
  },
});
