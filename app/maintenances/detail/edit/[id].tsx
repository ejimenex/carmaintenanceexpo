import { colors, FormCheckbox } from "@/app/files/FormControls";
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
  MaintenanceDetail,
  translatedCatalogModuleService,
  translatedMaintenanceDetailModuleService,
} from "@/services/translatedModulesService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type MaintenanceDetailForm = {
  name: string;
  description: string;
  diagnosis: string;
  mileage: string;
  cost: string;
  technician: string;
  labourCost: string;
  maintenanceTypeId: string;
  nextMaintenanceDate: string;
  statusName: string;
};

type Option = {
  label: string;
  value: string;
};

type MaintenancePartDraft = {
  name: string;
  quantity: string;
  unitOfMeasure: string;
  cost: string;
};

type MaintenancePartItem = {
  Name: string;
  Quantity: number;
  UnitOfMeasure: string;
  Cost: number;
};

type ActiveTab = "basic" | "parts";

type MaintenancePartApiItem = {
  id?: string;
  name?: string | null;
  quantity?: number | null;
  unitOfMeasure?: string | null;
  cost?: number | null;
};

type MaintenanceDetailByIdApi = {
  id: string;
  name?: string | null;
  description?: string | null;
  diagnosis?: string | null;
  mileage?: number | null;
  cost?: number | null;
  labourCost?: number | null;
  processHeaderId?: string | null;
  maintenanceTypeId?: string | null;
  maintenanceType?: string | null;
  technician?: string | null;
  statusId?: string | null;
  maintenanceStatus?: string | null;
  nextMaintenanceDate?: string | null;
  maintenanceParts?: MaintenancePartApiItem[];
  basicMaintenances?: string[];
};

const INITIAL_FORM: MaintenanceDetailForm = {
  name: "",
  description: "",
  diagnosis: "",
  mileage: "0",
  cost: "0",
  technician: "",
  labourCost: "0",
  maintenanceTypeId: "",
  nextMaintenanceDate: "",
  statusName: "Pending",
};

const INITIAL_PART_DRAFT: MaintenancePartDraft = {
  name: "",
  quantity: "",
  unitOfMeasure: "",
  cost: "",
};

function parseDateOrNull(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function formatLocalDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeApiDate(value?: string | null): string {
  if (!value) {
    return "";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return formatLocalDateOnly(parsed);
}

export default function EditMaintenanceDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const detailId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [values, setValues] = useState<MaintenanceDetailForm>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [processHeaderId, setProcessHeaderId] = useState<string>("");

  const [maintenanceTypeOptions, setMaintenanceTypeOptions] = useState<
    Option[]
  >([]);
  const [basicMaintenanceOptions, setBasicMaintenanceOptions] = useState<
    Option[]
  >([]);
  const [unitOfMeasureOptions, setUnitOfMeasureOptions] = useState<Option[]>(
    [],
  );

  const [selectedBasicMaintenances, setSelectedBasicMaintenances] = useState<
    string[]
  >([]);
  const [draftBasicMaintenances, setDraftBasicMaintenances] = useState<
    string[]
  >([]);
  const [isBasicModalOpen, setIsBasicModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("basic");

  const [maintenanceParts, setMaintenanceParts] = useState<
    MaintenancePartItem[]
  >([]);
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [partDraft, setPartDraft] =
    useState<MaintenancePartDraft>(INITIAL_PART_DRAFT);
  const [partDraftError, setPartDraftError] = useState<string>("");

  useEffect(() => {
    void loadInitial();
  }, [detailId]);

  async function loadInitial() {
    if (!detailId) {
      showErrorAlert("Error", "Missing detail id");
      return;
    }

    setInitialLoading(true);
    setCatalogLoading(true);
    try {
      const [
        maintenanceTypeResponse,
        basicMaintenanceResponse,
        unitOfMeasureResponse,
        detailResponse,
      ] = await Promise.all([
        translatedCatalogModuleService.getMaintenanceType(),
        translatedCatalogModuleService.getBasicMaintenance(),
        translatedCatalogModuleService.getUnitOfMeasure(),
        translatedMaintenanceDetailModuleService.getById(detailId),
      ]);

      if (maintenanceTypeResponse.success) {
        const list = (maintenanceTypeResponse.data ?? []).map(
          (item: Catalog) => ({
            label: item.name,
            value: item.code,
          }),
        );
        setMaintenanceTypeOptions(list.filter((item) => item.value));
      } else {
        showErrorAlert(
          "Error",
          maintenanceTypeResponse.message ??
            "No se pudo cargar maintenance type",
        );
      }

      if (basicMaintenanceResponse.success) {
        const list = (basicMaintenanceResponse.data ?? [])
          .map((item: Catalog) => ({
            label: item.name,
            value: item.id ?? "",
          }))
          .filter((item) => item.value);
        setBasicMaintenanceOptions(list);
      } else {
        showErrorAlert(
          "Error",
          basicMaintenanceResponse.message ??
            "No se pudo cargar basic maintenance",
        );
      }

      if (unitOfMeasureResponse.success) {
        const list = (unitOfMeasureResponse.data ?? [])
          .map((item: Catalog) => ({
            label: item.name,
            value: item.id ?? item.code,
          }))
          .filter((item) => item.value);
        setUnitOfMeasureOptions(list);
      } else {
        showErrorAlert(
          "Error",
          unitOfMeasureResponse.message ?? "No se pudo cargar unit of measure",
        );
      }

      if (!detailResponse.success || !detailResponse.data) {
        showErrorAlert(
          "Error",
          detailResponse.message ?? "No se pudo cargar maintenance detail",
        );
        return;
      }

      const detail = detailResponse.data as unknown as MaintenanceDetailByIdApi;
      setProcessHeaderId(detail.processHeaderId ?? "");

      setValues({
        name: detail.name ?? "",
        description: detail.description ?? "",
        diagnosis: detail.diagnosis ?? "",
        mileage: String(detail.mileage ?? 0),
        cost: String(detail.cost ?? 0),
        technician: detail.technician ?? "",
        labourCost: String(detail.labourCost ?? 0),
        maintenanceTypeId: detail.maintenanceTypeId ?? "",
        nextMaintenanceDate: normalizeApiDate(detail.nextMaintenanceDate),
        statusName: detail.maintenanceStatus ?? detail.statusId ?? "Pending",
      });

      setSelectedBasicMaintenances(detail.basicMaintenances ?? []);

      const mappedParts = (detail.maintenanceParts ?? []).map((part) => ({
        Name: part.name ?? "",
        Quantity: Number(part.quantity ?? 0),
        UnitOfMeasure: part.unitOfMeasure ?? "",
        Cost: Number(part.cost ?? 0),
      }));
      setMaintenanceParts(mappedParts);
    } catch {
      showErrorAlert("Error", "No se pudo cargar el detalle");
    } finally {
      setCatalogLoading(false);
      setInitialLoading(false);
    }
  }

  const selectedBasicMaintenanceItems = useMemo(() => {
    const byId = new Map(
      basicMaintenanceOptions.map((item) => [item.value, item]),
    );
    return selectedBasicMaintenances
      .map((id) => byId.get(id))
      .filter((item): item is Option => Boolean(item));
  }, [basicMaintenanceOptions, selectedBasicMaintenances]);

  const unitLabelById = useMemo(
    () => new Map(unitOfMeasureOptions.map((item) => [item.value, item.label])),
    [unitOfMeasureOptions],
  );

  const totalPartsCost = useMemo(
    () =>
      maintenanceParts.reduce(
        (total, part) => total + part.Quantity * part.Cost,
        0,
      ),
    [maintenanceParts],
  );

  const errors = useMemo(() => {
    const next: Partial<Record<keyof MaintenanceDetailForm, string>> = {};

    if (!detailId) {
      next.name = "No maintenance detail selected";
      return next;
    }

    if (!values.name.trim()) {
      next.name = "Name is required";
    }

    if (!values.diagnosis.trim()) {
      next.diagnosis = "Diagnosis is required";
    }

    const mileageValue = Number(values.mileage);
    if (!Number.isFinite(mileageValue) || mileageValue < 0) {
      next.mileage = "Mileage must be a valid number";
    }

    const costValue = Number(values.cost);
    if (!Number.isFinite(costValue) || costValue < 0) {
      next.cost = "Cost must be a valid number";
    }

    return next;
  }, [detailId, values]);

  const disableSave =
    loading ||
    catalogLoading ||
    initialLoading ||
    Object.keys(errors).length > 0 ||
    !detailId;

  function toggleDraftBasicMaintenance(id: string) {
    setDraftBasicMaintenances((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  }

  function openBasicMaintenanceModal() {
    setDraftBasicMaintenances(selectedBasicMaintenances);
    setIsBasicModalOpen(true);
  }

  function closeBasicMaintenanceModal(applyChanges: boolean) {
    if (applyChanges) {
      setSelectedBasicMaintenances(draftBasicMaintenances);
    }
    setIsBasicModalOpen(false);
  }

  function removeBasicMaintenance(id: string) {
    setSelectedBasicMaintenances((prev) => prev.filter((item) => item !== id));
  }

  function openPartModal() {
    setPartDraft(INITIAL_PART_DRAFT);
    setPartDraftError("");
    setIsPartModalOpen(true);
  }

  function closePartModal() {
    setIsPartModalOpen(false);
    setPartDraftError("");
  }

  function addPartFromDraft() {
    const name = partDraft.name.trim();
    const quantity = Number(partDraft.quantity);
    const cost = Number(partDraft.cost);

    if (!name) {
      setPartDraftError("Part name is required");
      return;
    }

    if (!partDraft.unitOfMeasure) {
      setPartDraftError("Unit of measure is required");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setPartDraftError("Quantity must be greater than 0");
      return;
    }

    if (!Number.isFinite(cost) || cost < 0) {
      setPartDraftError("Cost must be a valid number");
      return;
    }

    setMaintenanceParts((prev) => [
      ...prev,
      {
        Name: name,
        Quantity: quantity,
        UnitOfMeasure: partDraft.unitOfMeasure,
        Cost: cost,
      },
    ]);
    closePartModal();
  }

  function removePart(index: number) {
    setMaintenanceParts((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function onSave() {
    if (disableSave || !detailId) {
      showErrorAlert("Validation", "Please complete required fields");
      return;
    }

    setLoading(true);
    try {
      const payload: MaintenanceDetail = {
        id: detailId,
        MaintenanceDetailId: detailId,
        name: values.name.trim(),
        description: values.description.trim(),
        diagnosis: values.diagnosis.trim(),
        mileage: Number(values.mileage),
        cost: Number(values.cost),
        labourCost: Number(values.labourCost || 0),
        processHeaderId,
        maintenanceTypeId: values.maintenanceTypeId,
        maintenanceTypeName: "",
        technician: values.technician.trim(),
        Technician: values.technician.trim(),
        statusName: values.statusName || "Pending",
        nextMaintenanceDate: values.nextMaintenanceDate || null,
        maintenanceParts,
        basicMaintenances: selectedBasicMaintenances,
      };

      const response = await translatedMaintenanceDetailModuleService.update(
        detailId,
        payload,
      );
      if (response.success) {
        showSuccessAlert("Success", "Maintenance detail updated successfully");
        router.replace(`/maintenances/detail/${processHeaderId}` as never);
        return;
      }

      showErrorAlert(
        "Error",
        response.message ?? "Could not update maintenance detail",
      );
    } catch {
      showErrorAlert("Error", "Could not update maintenance detail");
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
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Edit Maintenance Detail</Text>
          <Text style={styles.subtitle}>
            Modificar detalle de repuestos y talleres
          </Text>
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
              placeholder="Nombre del detalle"
              error={errors.name}
            />

            <TextFieldRow
              label="Description"
              value={values.description}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, description: text }))
              }
              placeholder="Descripcion de detalle"
              multiline
            />

            <TextFieldRow
              label="Diagnosis"
              required
              value={values.diagnosis}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, diagnosis: text }))
              }
              placeholder="Diagnostico del carro"
              multiline
              error={errors.diagnosis}
            />

            <TextFieldRow
              label="Technician"
              value={values.technician}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, technician: text }))
              }
              placeholder="Ej: Jose Martinez"
            />

            <TextFieldRow
              label="Mano de obra"
              value={values.labourCost}
              onChangeText={(text) =>
                setValues((prev) => ({
                  ...prev,
                  labourCost: text.replace(/[^0-9.]/g, ""),
                }))
              }
              keyboardType="decimal-pad"
              placeholder="0"
              last
            />
          </SectionCard>
        </View>

        <View style={styles.section}>
          <SectionLabel>Metrics</SectionLabel>
          <SectionCard>
            <TextFieldRow
              label="Mileage"
              value={values.mileage}
              onChangeText={(text) =>
                setValues((prev) => ({
                  ...prev,
                  mileage: text.replace(/[^0-9]/g, ""),
                }))
              }
              keyboardType="number-pad"
              placeholder="0"
              error={errors.mileage}
            />

            <TextFieldRow
              label="Cost"
              required
              value={values.cost}
              onChangeText={(text) =>
                setValues((prev) => ({
                  ...prev,
                  cost: text.replace(/[^0-9.]/g, ""),
                }))
              }
              keyboardType="decimal-pad"
              placeholder="0"
              error={errors.cost}
            />

            <SelectFieldRow
              label="Maintenance type"
              value={values.maintenanceTypeId}
              options={maintenanceTypeOptions}
              onChange={(value) =>
                setValues((prev) => ({ ...prev, maintenanceTypeId: value }))
              }
              placeholder="Select maintenance type"
              loading={catalogLoading && maintenanceTypeOptions.length === 0}
            />

            <DateFieldRow
              label="Next maintenance date"
              mode="date"
              value={parseDateOrNull(values.nextMaintenanceDate)}
              onChange={(date) =>
                setValues((prev) => ({
                  ...prev,
                  nextMaintenanceDate: formatLocalDateOnly(date),
                }))
              }
              placeholder="Seleccionar fecha"
              last
            />
          </SectionCard>
        </View>

        <View style={styles.section}>
          <SectionLabel>Details</SectionLabel>
          <View style={styles.detailsCard}>
            <View style={styles.tabsRow}>
              <Pressable
                style={[
                  styles.tabButton,
                  activeTab === "basic" && styles.tabButtonActive,
                ]}
                onPress={() => setActiveTab("basic")}
              >
                <Text
                  style={[
                    styles.tabButtonText,
                    activeTab === "basic" && styles.tabButtonTextActive,
                  ]}
                >
                  BasicMaintenance
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.tabButton,
                  activeTab === "parts" && styles.tabButtonActive,
                ]}
                onPress={() => setActiveTab("parts")}
              >
                <Text
                  style={[
                    styles.tabButtonText,
                    activeTab === "parts" && styles.tabButtonTextActive,
                  ]}
                >
                  MaintenancePart
                </Text>
              </Pressable>
            </View>

            {activeTab === "basic" ? (
              <>
                <Pressable
                  style={styles.openModalButton}
                  onPress={openBasicMaintenanceModal}
                >
                  <Text style={styles.openModalButtonText}>
                    + Agregar basicos
                  </Text>
                </Pressable>

                {selectedBasicMaintenanceItems.length === 0 ? (
                  <Text style={styles.emptyText}>
                    No basic maintenances selected
                  </Text>
                ) : (
                  <View style={styles.selectedList}>
                    {selectedBasicMaintenanceItems.map((item) => (
                      <View key={item.value} style={styles.selectedItem}>
                        <Text style={styles.selectedItemText}>
                          {item.label}
                        </Text>
                        <Pressable
                          onPress={() => removeBasicMaintenance(item.value)}
                        >
                          <Text style={styles.removeText}>Eliminar</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </>
            ) : (
              <>
                <Pressable
                  style={styles.openModalButton}
                  onPress={openPartModal}
                >
                  <Text style={styles.openModalButtonText}>
                    + Agregar parte
                  </Text>
                </Pressable>

                {maintenanceParts.length === 0 ? (
                  <Text style={styles.emptyText}>
                    No maintenance parts added
                  </Text>
                ) : (
                  <View style={styles.selectedList}>
                    {maintenanceParts.map((part, index) => (
                      <View
                        key={`${part.Name}-${index}`}
                        style={styles.selectedItem}
                      >
                        <View style={styles.partInfoWrap}>
                          <Text style={styles.selectedItemText}>
                            {part.Name}
                          </Text>
                          <Text style={styles.partMetaText}>
                            Qty: {part.Quantity} | Unit:{" "}
                            {unitLabelById.get(part.UnitOfMeasure) || "N/A"} |
                            Cost: {part.Cost.toFixed(2)}
                          </Text>
                        </View>
                        <Pressable onPress={() => removePart(index)}>
                          <Text style={styles.removeText}>Eliminar</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.totalWrap}>
                  <Text style={styles.totalLabel}>Total parts cost</Text>
                  <Text style={styles.totalValue}>
                    {totalPartsCost.toFixed(2)}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText="Save"
        saveButtonDisabled={disableSave}
        saveButtonLoading={loading}
        customBackRoute={
          processHeaderId
            ? `/maintenances/detail/${processHeaderId}`
            : "/maintenances"
        }
        onSave={() => void onSave()}
      />

      <Modal
        visible={isBasicModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => closeBasicMaintenanceModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalDismissArea}
            onPress={() => closeBasicMaintenanceModal(false)}
          />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Basic maintenances</Text>
            <ScrollView style={styles.modalList}>
              {basicMaintenanceOptions.map((item) => (
                <FormCheckbox
                  key={item.value}
                  label={item.label}
                  checked={draftBasicMaintenances.includes(item.value)}
                  onChange={() => toggleDraftBasicMaintenance(item.value)}
                />
              ))}

              {basicMaintenanceOptions.length === 0 ? (
                <Text style={styles.emptyText}>No options available</Text>
              ) : null}
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => closeBasicMaintenanceModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalApplyButton]}
                onPress={() => closeBasicMaintenanceModal(true)}
              >
                <Text style={styles.modalApplyText}>Aplicar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isPartModalOpen}
        transparent
        animationType="fade"
        onRequestClose={closePartModal}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={styles.modalDismissArea} onPress={closePartModal} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Agregar maintenance part</Text>
            <ScrollView
              style={styles.modalList}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.partFormCard}>
                <TextFieldRow
                  label="Name"
                  value={partDraft.name}
                  onChangeText={(text) =>
                    setPartDraft((prev) => ({ ...prev, name: text }))
                  }
                  placeholder="Nombre de la parte"
                />

                <TextFieldRow
                  label="Quantity"
                  value={partDraft.quantity}
                  onChangeText={(text) =>
                    setPartDraft((prev) => ({
                      ...prev,
                      quantity: text.replace(/[^0-9.]/g, ""),
                    }))
                  }
                  keyboardType="decimal-pad"
                  placeholder="0"
                />

                <SelectFieldRow
                  label="Unit of measure"
                  value={partDraft.unitOfMeasure}
                  options={unitOfMeasureOptions}
                  onChange={(value) =>
                    setPartDraft((prev) => ({ ...prev, unitOfMeasure: value }))
                  }
                  placeholder="Select unit"
                  loading={catalogLoading && unitOfMeasureOptions.length === 0}
                />

                <TextFieldRow
                  label="Cost"
                  value={partDraft.cost}
                  onChangeText={(text) =>
                    setPartDraft((prev) => ({
                      ...prev,
                      cost: text.replace(/[^0-9.]/g, ""),
                    }))
                  }
                  keyboardType="decimal-pad"
                  placeholder="0"
                  last
                />
              </View>

              {partDraftError ? (
                <Text style={styles.partFormError}>{partDraftError}</Text>
              ) : null}
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={closePartModal}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalApplyButton]}
                onPress={addPartFromDraft}
              >
                <Text style={styles.modalApplyText}>Agregar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  detailsCard: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 16,
    gap: 14,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  openModalButton: {
    backgroundColor: colors.accentSoft,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  openModalButtonText: {
    color: colors.accent,
    fontWeight: "700",
    fontSize: 14,
  },
  emptyText: {
    color: colors.inkFaint,
    fontSize: 13,
  },
  selectedList: {
    gap: 8,
  },
  selectedItem: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.bg,
  },
  selectedItemText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    paddingRight: 8,
  },
  partInfoWrap: {
    flex: 1,
    paddingRight: 8,
  },
  partMetaText: {
    color: colors.inkMuted,
    fontSize: 12,
    marginTop: 2,
  },
  removeText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "700",
  },
  tabsRow: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    borderRadius: 11,
    paddingVertical: 10,
    alignItems: "center",
  },
  tabButtonActive: {
    backgroundColor: colors.card,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  tabButtonText: {
    color: colors.inkMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  tabButtonTextActive: {
    color: colors.accent,
  },
  totalWrap: {
    borderTopWidth: 1,
    borderTopColor: "#EEF1F0",
    paddingTop: 10,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 32, 29, 0.45)",
    justifyContent: "flex-end",
  },
  modalDismissArea: {
    flex: 1,
  },
  modalCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 20,
    maxHeight: "70%",
    gap: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.ink,
  },
  modalList: {
    maxHeight: 380,
  },
  partFormCard: {
    backgroundColor: colors.bg,
    borderRadius: 18,
    overflow: "hidden",
  },
  partFormError: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 8,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
  modalButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalCancelButton: {
    backgroundColor: colors.bg,
  },
  modalApplyButton: {
    backgroundColor: colors.accent,
  },
  modalCancelText: {
    color: colors.inkMuted,
    fontWeight: "700",
    fontSize: 14,
  },
  modalApplyText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
});
