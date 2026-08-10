import { UserPreference } from "@/services/userPreferencesService";
import { ThemeColor, themeService } from "@/services/themeService";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

type SelectOption = { id: string; label: string };

type Props = {
  values: UserPreference;
  languageOptions: SelectOption[];
  countryOptions: SelectOption[];
  currencyOptions: SelectOption[];
  themeColors: ThemeColor[];
  onChange: <K extends keyof UserPreference>(
    field: K,
    value: UserPreference[K],
  ) => void;
  onThemeColorSelect: (colorId: string) => void;
};

function ChipSelect({
  label,
  required,
  options,
  field,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  options: SelectOption[];
  field: "languageId" | "countryId" | "currencyId";
  value: string;
  onChange: Props["onChange"];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>
        {label}
        {required ? " *" : ""}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {options.map((item) => {
          const selected = value === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onChange(field, item.id)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text
                style={[styles.chipText, selected && styles.chipTextSelected]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function UserPreferencesForm({
  values,
  languageOptions,
  countryOptions,
  currencyOptions,
  themeColors,
  onChange,
  onThemeColorSelect,
}: Props) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Preferencias de Usuario</Text>
      <Text style={styles.subtitle}>
        Personaliza la configuración de tu aplicación
      </Text>

      <ChipSelect
        label="Idioma"
        required
        options={languageOptions}
        field="languageId"
        value={values.languageId}
        onChange={onChange}
      />

      <ChipSelect
        label="País"
        required
        options={countryOptions}
        field="countryId"
        value={values.countryId}
        onChange={onChange}
      />

      <ChipSelect
        label="Moneda"
        required
        options={currencyOptions}
        field="currencyId"
        value={values.currencyId}
        onChange={onChange}
      />

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Color del Tema</Text>
        <Text style={styles.hint}>
          Elige el color principal para el menú, encabezado y otros elementos
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {themeColors.map((item) => {
            const selected = values.themeColor === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => onThemeColorSelect(item.id)}
                style={[styles.colorChip, selected && styles.chipSelected]}
              >
                <View
                  style={[styles.colorDot, { backgroundColor: item.color }]}
                >
                  {selected ? (
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.chipText,
                    selected && styles.chipTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Configuración de Notificaciones</Text>

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleLabel}>Notificaciones Push</Text>
            <Text style={styles.hint}>
              Recibir notificaciones push en tu dispositivo
            </Text>
          </View>
          <Switch
            value={values.pushEnabled}
            onValueChange={(v) => onChange("pushEnabled", v)}
            trackColor={{ false: "#D1D5DB", true: "#93C5FD" }}
            thumbColor={values.pushEnabled ? "#2563EB" : "#fff"}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleLabel}>Notificaciones por Email</Text>
            <Text style={styles.hint}>
              Recibir notificaciones por correo electrónico
            </Text>
          </View>
          <Switch
            value={values.emailEnabled}
            onValueChange={(v) => onChange("emailEnabled", v)}
            trackColor={{ false: "#D1D5DB", true: "#93C5FD" }}
            thumbColor={values.emailEnabled ? "#2563EB" : "#fff"}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleLabel}>Notificar Antes por Días</Text>
            <Text style={styles.hint}>
              Avisos antes de fechas de mantenimiento programadas
            </Text>
          </View>
          <Switch
            value={values.notifyBeforeDays}
            onValueChange={(v) => onChange("notifyBeforeDays", v)}
            trackColor={{ false: "#D1D5DB", true: "#93C5FD" }}
            thumbColor={values.notifyBeforeDays ? "#2563EB" : "#fff"}
          />
        </View>

        <View style={[styles.toggleRow, styles.toggleRowLast]}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleLabel}>
              Notificar Antes por Kilómetros
            </Text>
            <Text style={styles.hint}>
              Avisos antes del kilometraje de mantenimiento
            </Text>
          </View>
          <Switch
            value={values.notifyBeforeKm}
            onValueChange={(v) => onChange("notifyBeforeKm", v)}
            trackColor={{ false: "#D1D5DB", true: "#93C5FD" }}
            thumbColor={values.notifyBeforeKm ? "#2563EB" : "#fff"}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 110,
    gap: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#4B5563",
    marginBottom: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "600",
  },
  hint: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  chipSelected: {
    borderColor: "#2563EB",
    backgroundColor: "#DBEAFE",
  },
  chipText: {
    color: "#111827",
    fontSize: 13,
  },
  chipTextSelected: {
    color: "#1D4ED8",
    fontWeight: "600",
  },
  colorChip: {
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
    minWidth: 72,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 14,
    gap: 4,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  toggleRowLast: {
    borderBottomWidth: 0,
  },
  toggleText: {
    flex: 1,
    gap: 2,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
});
