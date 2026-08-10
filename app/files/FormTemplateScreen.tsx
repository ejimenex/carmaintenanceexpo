/**
 * ==================================================================
 * FORMULARIO ESTÁNDAR — PLANTILLA GUÍA
 * ==================================================================
 * Este archivo es una PLANTILLA de referencia. Úsalo como punto de
 * partida para crear cualquier otro formulario de la app (vehículos,
 * mantenimientos, combustible, choferes, etc.):
 *
 *   1. Copia este archivo y renómbralo (ej. AddMaintenanceScreen.tsx)
 *   2. Cambia el tipo `FormValues` por los campos que necesites
 *   3. Reutiliza los componentes de "app/files/FormControls"
 *      (FormInput, FormSelect, FormCheckbox, FormRadioGroup,
 *      FormDateTimeField, FormButton) — así TODOS los formularios
 *      mantienen el mismo look & feel.
 * ==================================================================
 */

import {
  colors,
  FormButton,
  FormCheckbox,
  FormDateTimeField,
  FormInput,
  FormRadioGroup,
  FormSelect,
} from "./FormControls";
import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type FormValues = {
  vehicle: string;
  description: string;
  cost: string;
  mileage: string;
  workshop: string;
  priority: string; // radio: low | medium | high
  notifyOwner: boolean; // checkbox
  scheduledDate: Date | null; // datetime
};

const WORKSHOP_OPTIONS = [
  { label: "Taller Central", value: "taller-central" },
  { label: "AutoServicio Norte", value: "autoservicio-norte" },
  { label: "Estación García", value: "estacion-garcia" },
];

const PRIORITY_OPTIONS = [
  { label: "Baja", value: "low" },
  { label: "Media", value: "medium" },
  { label: "Alta", value: "high" },
];

export default function FormTemplateScreen() {
  const [values, setValues] = useState<FormValues>({
    vehicle: "",
    description: "",
    cost: "",
    mileage: "",
    workshop: "",
    priority: "medium",
    notifyOwner: true,
    scheduledDate: null,
  });
  const [saving, setSaving] = useState(false);
  const [searching, setSearching] = useState(false);

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  const isValid = useMemo(
    () => values.vehicle.trim().length > 0 && values.workshop.length > 0,
    [values.vehicle, values.workshop],
  );

  async function onAdd() {
    if (!isValid) return;
    setSaving(true);
    // TODO: llamar al servicio correspondiente, ej:
    // await vehicleMaintenanceService.create(values)
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
  }

  async function onSearch() {
    setSearching(true);
    // TODO: llamar al servicio de búsqueda con los filtros del form
    await new Promise((r) => setTimeout(r, 600));
    setSearching(false);
  }

  function onClear() {
    setValues({
      vehicle: "",
      description: "",
      cost: "",
      mileage: "",
      workshop: "",
      priority: "medium",
      notifyOwner: true,
      scheduledDate: null,
    });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.pageHeader}>
          <Text style={styles.eyebrow}>Plantilla</Text>
          <Text style={styles.pageTitle}>Formulario estándar</Text>
          <Text style={styles.pageSubtitle}>
            Referencia de todos los tipos de campo disponibles
          </Text>
        </View>

        {/* Sección: Input de texto */}
        <Section title="Texto">
          <FormInput
            label="Vehículo / placa"
            required
            placeholder="Ej. ABC-1234"
            value={values.vehicle}
            onChangeText={(v) => set("vehicle", v)}
          />
          <FormInput
            label="Costo estimado"
            prefix="$"
            keyboardType="decimal-pad"
            placeholder="0.00"
            value={values.cost}
            onChangeText={(v) => set("cost", v.replace(/[^0-9.]/g, ""))}
          />
          <FormInput
            label="Kilometraje"
            suffix="km"
            keyboardType="number-pad"
            placeholder="0"
            value={values.mileage}
            onChangeText={(v) => set("mileage", v.replace(/\D/g, ""))}
          />
          <FormInput
            label="Descripción"
            placeholder="Detalles del mantenimiento..."
            multiline
            value={values.description}
            onChangeText={(v) => set("description", v)}
          />
        </Section>

        {/* Sección: Select */}
        <Section title="Selección">
          <FormSelect
            label="Taller"
            required
            placeholder="Elegir taller"
            value={values.workshop}
            options={WORKSHOP_OPTIONS}
            onChange={(v) => set("workshop", v)}
          />
        </Section>

        {/* Sección: Radio buttons */}
        <Section title="Prioridad">
          <FormRadioGroup
            label="Nivel de prioridad"
            value={values.priority}
            options={PRIORITY_OPTIONS}
            onChange={(v) => set("priority", v)}
            direction="row"
          />
        </Section>

        {/* Sección: Checkbox */}
        <Section title="Opciones">
          <FormCheckbox
            label="Notificar al propietario"
            description="Se enviará un correo cuando se complete el registro"
            checked={values.notifyOwner}
            onChange={(v) => set("notifyOwner", v)}
          />
        </Section>

        {/* Sección: Fecha / hora */}
        <Section title="Fecha">
          <FormDateTimeField
            label="Fecha programada"
            mode="datetime"
            value={values.scheduledDate}
            onChange={(d) => set("scheduledDate", d)}
          />
        </Section>

        {/* Sección: Botones */}
        <Section title="Acciones">
          <View style={styles.buttonRow}>
            <View style={{ flex: 1 }}>
              <FormButton
                label="Agregar"
                icon="＋"
                variant="primary"
                loading={saving}
                disabled={!isValid}
                onPress={onAdd}
              />
            </View>
            <View style={{ flex: 1 }}>
              <FormButton
                label="Buscar"
                icon="🔍"
                variant="secondary"
                loading={searching}
                onPress={onSearch}
              />
            </View>
          </View>
          <View style={styles.buttonRow}>
            <View style={{ flex: 1 }}>
              <FormButton label="Limpiar" variant="outline" onPress={onClear} />
            </View>
            <View style={{ flex: 1 }}>
              <FormButton
                label="Cancelar"
                variant="ghost"
                onPress={() => {}}
              />
            </View>
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Wrapper de sección reutilizable: título + card contenedora */
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionAccentBar} />
        <Text style={styles.sectionLabel}>{title}</Text>
      </View>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
    gap: 24,
  },
  pageHeader: { gap: 4 },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: colors.accent,
    textTransform: "uppercase",
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.3,
  },
  pageSubtitle: { fontSize: 14, color: colors.inkMuted, marginTop: 2 },

  section: { gap: 10 },
  sectionHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionAccentBar: {
    width: 3,
    height: 14,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: 0.2,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 16,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  buttonRow: { flexDirection: "row", gap: 12 },
});
