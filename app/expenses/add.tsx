import {
    colors,
    FormDateTimeField,
    FormInput,
    FormSelect,
    SelectOption,
} from "@/app/files/FormControls";
import AppFooterComponent from "@/components/AppFooterComponent";
import { expensesStyles as s } from "@/components/expenses/expensesStyles";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import { expenseService } from "@/services/expenseService";
import { expenseTypeService } from "@/services/expenseTypeService";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    Modal,
    Pressable,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

type ExpenseFormValues = {
  date: Date | null;
  expenseType: string;
  amount: string;
  note: string;
};

export default function AddExpenseScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [typeOptions, setTypeOptions] = useState<SelectOption[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [isAddTypeOpen, setIsAddTypeOpen] = useState(false);
  const [newTypeLabel, setNewTypeLabel] = useState("");
  const [values, setValues] = useState<ExpenseFormValues>({
    date: new Date(),
    expenseType: "",
    amount: "",
    note: "",
  });

  const resolveApiErrorMessage = (
    message?: string,
    errors?: string[],
    fallback = "Ocurrio un error inesperado",
  ) => {
    if (message && message.trim().length > 0) {
      return message;
    }

    if (errors && errors.length > 0) {
      return errors.join(", ");
    }

    return fallback;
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

  useEffect(() => {
    void loadExpenseTypes();
  }, []);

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
        const newOption: SelectOption = {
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

  const onSubmit = async () => {
    if (hasErrors) {
      showErrorAlert("Validacion", "Completa los campos obligatorios");
      return;
    }

    setLoading(true);
    try {
      const cost = Number(values.amount.replace(",", "."));
      const response = await expenseService.create({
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
            "No se pudo registrar el gasto",
          ),
        );
        return;
      }

      showSuccessAlert("Guardado", "Gasto registrado correctamente");
      router.replace("/expenses" as never);
    } catch {
      showErrorAlert("Error", "No se pudo registrar el gasto");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView
        contentContainerStyle={s.formContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.pageHeaderText}>
          <Text style={s.eyebrow}>Finanzas</Text>
          <Text style={s.pageTitle}>Nuevo gasto</Text>
          <Text style={s.pageSubtitle}>Registra un gasto operativo</Text>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>Informacion principal</Text>
          </View>
          <View style={s.formCard}>
            <FormDateTimeField
              label="Fecha"
              required
              value={values.date}
              onChange={(date) => setValues((prev) => ({ ...prev, date }))}
              error={errors.date}
            />

            <View style={s.inlineRow}>
              <View style={s.inlineGrow}>
                <FormSelect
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
                  emptyText="No hay tipos de gasto disponibles"
                />
              </View>
              <Pressable
                style={s.addTypeButton}
                onPress={() => setIsAddTypeOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Agregar tipo de gasto"
              >
                <Text style={s.addTypeButtonText}>+</Text>
              </Pressable>
            </View>

            <FormInput
              label="Monto"
              required
              value={values.amount}
              onChangeText={(amount) =>
                setValues((prev) => ({ ...prev, amount }))
              }
              placeholder="0.00"
              prefix="$"
              keyboardType="decimal-pad"
              error={errors.amount}
            />

            <FormInput
              label="Nota"
              value={values.note}
              onChangeText={(note) => setValues((prev) => ({ ...prev, note }))}
              placeholder="Detalle adicional"
              multiline
              numberOfLines={4}
              style={{ minHeight: 96, textAlignVertical: "top" }}
            />
          </View>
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
          style={s.modalBackdrop}
          onPress={() => setIsAddTypeOpen(false)}
        >
          <Pressable
            style={s.modalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={s.modalTitle}>Nuevo tipo de gasto</Text>
            <TextInput
              value={newTypeLabel}
              onChangeText={setNewTypeLabel}
              placeholder="Ejemplo: Lavado"
              placeholderTextColor={colors.inkFaint}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                minHeight: 44,
                paddingHorizontal: 12,
                color: colors.ink,
              }}
              autoFocus
              autoCapitalize="words"
            />
            <View style={s.modalActions}>
              <Pressable
                style={s.modalActionSecondary}
                onPress={() => {
                  setIsAddTypeOpen(false);
                  setNewTypeLabel("");
                }}
              >
                <Text style={s.modalActionSecondaryText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={s.modalActionPrimary}
                onPress={() => void addExpenseType()}
              >
                <Text style={s.modalActionPrimaryText}>Agregar</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
