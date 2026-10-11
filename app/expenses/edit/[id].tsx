import { colors } from "@/app/files/FormControls";
import {
  DateFieldRow,
  SectionCard,
  SectionLabel,
  SelectFieldRow,
  SelectRowOption,
  TextFieldRow,
} from "@/app/files/FormControlsV2";
import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import { expenseService } from "@/services/expenseService";
import { expenseTypeService } from "@/services/expenseTypeService";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type ExpenseFormValues = {
  date: Date | null;
  expenseType: string;
  amount: string;
  note: string;
};

function resolveApiErrorMessage(
  message?: string,
  errors?: string[],
  fallback = "Ocurrio un error inesperado",
) {
  if (message && message.trim().length > 0) {
    return message;
  }

  if (errors && errors.length > 0) {
    return errors.join(", ");
  }

  return fallback;
}

export default function EditExpenseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const expenseId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [typeOptions, setTypeOptions] = useState<SelectRowOption[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [isAddTypeOpen, setIsAddTypeOpen] = useState(false);
  const [newTypeLabel, setNewTypeLabel] = useState("");
  const [values, setValues] = useState<ExpenseFormValues>({
    date: new Date(),
    expenseType: "",
    amount: "",
    note: "",
  });

  useEffect(() => {
    void bootstrap();
  }, [expenseId]);

  async function bootstrap() {
    await Promise.all([loadExpenseTypes(), loadExpense()]);
    setInitialLoading(false);
  }

  async function loadExpense() {
    if (!expenseId) {
      showErrorAlert("Error", "Falta el id del gasto");
      return;
    }

    try {
      const response = await expenseService.getById(expenseId);
      if (response.success && response.data) {
        const parsedDate = new Date(response.data.rowDate);
        setValues({
          date: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
          expenseType: response.data.expenseTypeId,
          amount: String(response.data.cost ?? ""),
          note: response.data.note ?? "",
        });
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudo cargar el gasto",
        );
        router.replace("/expenses" as never);
      }
    } catch {
      showErrorAlert("Error", "No se pudo cargar el gasto");
      router.replace("/expenses" as never);
    }
  }

  const loadExpenseTypes = async () => {
    setLoadingTypes(true);
    try {
      const response = await expenseTypeService.getAllByUser();
      if (!response.success) {
        showErrorAlert(
          "Error",
          resolveApiErrorMessage(
            response.message,
            response.errors,
            "No se pudieron cargar los tipos de gasto",
          ),
        );
        return;
      }

      setTypeOptions(
        response.data.map((item) => ({
          label: item.name,
          value: item.id,
        })),
      );
    } catch {
      showErrorAlert("Error", "No se pudieron cargar los tipos de gasto");
    } finally {
      setLoadingTypes(false);
    }
  };

  const addExpenseType = async () => {
    const cleanLabel = newTypeLabel.trim();
    if (!cleanLabel) {
      showErrorAlert("Validacion", "Ingresa un nombre para el tipo de gasto");
      return;
    }

    const duplicated = typeOptions.some(
      (item) => item.label.toLowerCase() === cleanLabel.toLowerCase(),
    );

    if (duplicated) {
      showErrorAlert("Validacion", "Ese tipo de gasto ya existe");
      return;
    }

    try {
      const response = await expenseTypeService.create(cleanLabel);
      if (!response.success) {
        showErrorAlert(
          "Error",
          resolveApiErrorMessage(
            response.message,
            response.errors,
            "No se pudo crear el tipo de gasto",
          ),
        );
        return;
      }

      if (response.data) {
        const newOption: SelectRowOption = {
          label: response.data.name,
          value: response.data.id,
        };

        setTypeOptions((prev) => [newOption, ...prev]);
        setValues((prev) => ({ ...prev, expenseType: newOption.value }));
      } else {
        await loadExpenseTypes();
      }

      setNewTypeLabel("");
      setIsAddTypeOpen(false);
    } catch {
      showErrorAlert("Error", "No se pudo crear el tipo de gasto");
    }
  };

  const errors = useMemo(() => {
    const result: Partial<Record<keyof ExpenseFormValues, string>> = {};

    if (!values.date) {
      result.date = "La fecha es obligatoria";
    }

    if (!values.expenseType.trim()) {
      result.expenseType = "Selecciona un tipo de gasto";
    }

    const normalizedAmount = Number(values.amount.replace(",", "."));
    if (
      !values.amount.trim() ||
      Number.isNaN(normalizedAmount) ||
      normalizedAmount <= 0
    ) {
      result.amount = "Ingresa un monto valido mayor a 0";
    }

    return result;
  }, [values]);

  const hasErrors = Object.keys(errors).length > 0;

  const onSubmit = async () => {
    if (!expenseId || hasErrors) {
      showErrorAlert("Validacion", "Completa los campos obligatorios");
      return;
    }

    setLoading(true);
    try {
      const cost = Number(values.amount.replace(",", "."));
      const response = await expenseService.update(expenseId, {
        note: values.note.trim(),
        cost,
        expenseTypeId: values.expenseType,
        rowDate: (values.date ?? new Date()).toISOString(),
      });

      if (!response.success) {
        showErrorAlert(
          "Error",
          resolveApiErrorMessage(
            response.message,
            response.errors,
            "No se pudo actualizar el gasto",
          ),
        );
        return;
      }

      showSuccessAlert("Guardado", "Gasto actualizado correctamente");
      router.replace("/expenses" as never);
    } catch {
      showErrorAlert("Error", "No se pudo actualizar el gasto");
    } finally {
      setLoading(false);
    }
  };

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
          <Text style={styles.title}>Editar gasto</Text>
          <Text style={styles.subtitle}>Actualiza los datos del gasto</Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>Informacion principal</SectionLabel>
          <SectionCard>
            <DateFieldRow
              label="Fecha"
              required
              value={values.date}
              onChange={(date) => setValues((prev) => ({ ...prev, date }))}
              error={errors.date}
            />

            <SelectFieldRow
              label="Tipo de gasto"
              required
              value={values.expenseType}
              options={typeOptions}
              onChange={(expenseType) =>
                setValues((prev) => ({ ...prev, expenseType }))
              }
              placeholder="Selecciona un tipo"
              error={errors.expenseType}
              loading={loadingTypes}
            />

            <Pressable
              style={styles.addTypeRow}
              onPress={() => setIsAddTypeOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Agregar tipo de gasto"
            >
              <Ionicons name="add-circle-outline" size={18} color={colors.accent} />
              <Text style={styles.addTypeRowText}>Agregar nuevo tipo de gasto</Text>
            </Pressable>

            <TextFieldRow
              label="Monto"
              required
              value={values.amount}
              onChangeText={(amount) =>
                setValues((prev) => ({ ...prev, amount }))
              }
              placeholder="0.00"
              suffix="$"
              keyboardType="decimal-pad"
              error={errors.amount}
            />

            <TextFieldRow
              label="Nota"
              value={values.note}
              onChangeText={(note) => setValues((prev) => ({ ...prev, note }))}
              placeholder="Detalle adicional"
              multiline
              numberOfLines={3}
              style={{ minHeight: 60, textAlignVertical: "top" }}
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
        saveButtonDisabled={hasErrors}
        saveButtonLoading={loading}
        customBackRoute="/expenses"
        onSave={() => void onSubmit()}
      />

      <Modal visible={isAddTypeOpen} transparent animationType="fade">
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setIsAddTypeOpen(false)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={styles.modalTitle}>Nuevo tipo de gasto</Text>
            <TextInput
              value={newTypeLabel}
              onChangeText={setNewTypeLabel}
              placeholder="Ejemplo: Lavado"
              placeholderTextColor={colors.inkFaint}
              style={styles.modalInput}
              autoFocus
              autoCapitalize="words"
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalActionSecondary}
                onPress={() => {
                  setIsAddTypeOpen(false);
                  setNewTypeLabel("");
                }}
              >
                <Text style={styles.modalActionSecondaryText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={styles.modalActionPrimary}
                onPress={() => void addExpenseType()}
              >
                <Text style={styles.modalActionPrimaryText}>Agregar</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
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
  addTypeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1F0",
  },
  addTypeRowText: {
    color: colors.accent,
    fontSize: 13.5,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 32, 29, 0.45)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
    gap: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.ink,
  },
  modalInput: {
    backgroundColor: colors.bg,
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 15,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
  modalActionSecondary: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    backgroundColor: colors.bg,
  },
  modalActionSecondaryText: {
    color: colors.inkMuted,
    fontWeight: "700",
    fontSize: 14,
  },
  modalActionPrimary: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    backgroundColor: colors.accent,
  },
  modalActionPrimaryText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
});
