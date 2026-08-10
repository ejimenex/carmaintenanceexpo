import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View,
} from "react-native";

/**
 * ------------------------------------------------------------------
 * DESIGN TOKENS
 * Mismo sistema usado en el resto de la app (pantallas de vehículos).
 * Centraliza aquí los colores/spacing para que TODOS los formularios
 * se vean consistentes. Si ya tienes un archivo de estilos global,
 * mueve este objeto ahí y solo importa `colors` desde ese archivo.
 * ------------------------------------------------------------------
 */
export const colors = {
  bg: "#F5F7F7",
  card: "#FFFFFF",
  border: "#E6EBEA",
  ink: "#10201D",
  inkMuted: "#5B6B67",
  inkFaint: "#93A19D",
  accent: "#0E7C6B",
  accentSoft: "#E4F2EF",
  accentSoftBorder: "#BFE3DB",
  danger: "#B3261E",
  dangerSoft: "#FBE9E8",
};

/* ============================================================== */
/* FIELD WRAPPER (label + helper/error text reutilizable)          */
/* ============================================================== */
type FieldWrapperProps = {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  children: React.ReactNode;
};

export function FieldWrapper({
  label,
  required,
  error,
  helperText,
  children,
}: FieldWrapperProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label.toUpperCase()}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      {children}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

/* ============================================================== */
/* 1. TEXT INPUT                                                   */
/* ============================================================== */
type FormInputProps = TextInputProps & {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  prefix?: string; // e.g. "$"
  suffix?: string; // e.g. "km"
};

export function FormInput({
  label,
  required,
  error,
  helperText,
  prefix,
  suffix,
  style,
  ...inputProps
}: FormInputProps) {
  return (
    <FieldWrapper
      label={label}
      required={required}
      error={error}
      helperText={helperText}
    >
      <View
        style={[
          styles.inputWrap,
          error ? styles.inputWrapError : null,
          inputProps.multiline ? styles.inputWrapMultiline : null,
        ]}
      >
        {prefix ? <Text style={styles.affix}>{prefix}</Text> : null}
        <TextInput
          placeholderTextColor={colors.inkFaint}
          underlineColorAndroid="transparent"
          style={[
            styles.input,
            inputProps.multiline ? styles.inputMultiline : null,
            Platform.OS === "web" ? ({ outlineStyle: "none" } as any) : null,
            style,
          ]}
          {...inputProps}
        />
        {suffix ? <Text style={styles.affix}>{suffix}</Text> : null}
      </View>
    </FieldWrapper>
  );
}

/* ============================================================== */
/* 2. SELECT (modal + lista, sin librerías externas)                */
/* ============================================================== */
export type SelectOption = { label: string; value: string };

type FormSelectProps = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  loading?: boolean;
  emptyText?: string;
};

export function FormSelect({
  label,
  value,
  options,
  onChange,
  placeholder = "Seleccionar...",
  required,
  error,
  loading,
  emptyText = "No hay opciones disponibles",
}: FormSelectProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <FieldWrapper label={label} required={required} error={error}>
      <Pressable
        style={[styles.inputWrap, error ? styles.inputWrapError : null]}
        onPress={() => setOpen(true)}
      >
        <Text
          style={[styles.input, !selected ? { color: colors.inkFaint } : null]}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{label}</Text>
            {loading ? (
              <ActivityIndicator color={colors.accent} style={{ margin: 20 }} />
            ) : options.length === 0 ? (
              <Text style={styles.chipEmptyText}>{emptyText}</Text>
            ) : (
              <FlatList
                data={options}
                keyExtractor={(item) => item.value}
                style={{ maxHeight: 320 }}
                renderItem={({ item }) => {
                  const isSelected = item.value === value;
                  return (
                    <Pressable
                      style={[
                        styles.modalOption,
                        isSelected && styles.modalOptionSelected,
                      ]}
                      onPress={() => {
                        onChange(item.value);
                        setOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.modalOptionText,
                          isSelected && styles.modalOptionTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {isSelected ? (
                        <Text style={styles.checkMark}>✓</Text>
                      ) : null}
                    </Pressable>
                  );
                }}
              />
            )}
          </View>
        </Pressable>
      </Modal>
    </FieldWrapper>
  );
}

/* ============================================================== */
/* 3. CHECKBOX                                                     */
/* ============================================================== */
type FormCheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
};

export function FormCheckbox({
  label,
  checked,
  onChange,
  description,
}: FormCheckboxProps) {
  return (
    <Pressable style={styles.checkRow} onPress={() => onChange(!checked)}>
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked ? <Text style={styles.checkboxMark}>✓</Text> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.checkLabel}>{label}</Text>
        {description ? (
          <Text style={styles.helperText}>{description}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

/* ============================================================== */
/* 4. RADIO BUTTON GROUP                                           */
/* ============================================================== */
type FormRadioGroupProps = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  direction?: "column" | "row";
};

export function FormRadioGroup({
  label,
  value,
  options,
  onChange,
  required,
  error,
  direction = "column",
}: FormRadioGroupProps) {
  return (
    <FieldWrapper label={label} required={required} error={error}>
      <View
        style={{
          flexDirection: direction === "row" ? "row" : "column",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              style={styles.radioRow}
              onPress={() => onChange(option.value)}
            >
              <View
                style={[
                  styles.radioOuter,
                  selected && styles.radioOuterSelected,
                ]}
              >
                {selected ? <View style={styles.radioInner} /> : null}
              </View>
              <Text style={styles.radioLabel}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </FieldWrapper>
  );
}

/* ============================================================== */
/* 5. DATE / TIME PICKER                                           */
/* Requiere: @react-native-community/datetimepicker                */
/* ============================================================== */
type FormDateTimeFieldProps = {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  mode?: "date" | "time" | "datetime";
  required?: boolean;
  error?: string;
  placeholder?: string;
};

export function FormDateTimeField({
  label,
  value,
  onChange,
  mode = "date",
  required,
  error,
  placeholder = "Seleccionar fecha",
}: FormDateTimeFieldProps) {
  const [open, setOpen] = useState(false);

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    // En Android el picker se cierra solo; en iOS lo controlamos con el modal.
    if (Platform.OS === "android") {
      setOpen(false);
    }
    if (event.type === "set" && selected) {
      onChange(selected);
    }
  }

  function formatValue(date: Date) {
    if (mode === "time") {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    if (mode === "datetime") {
      return date.toLocaleString();
    }
    return date.toLocaleDateString();
  }

  return (
    <FieldWrapper label={label} required={required} error={error}>
      <Pressable
        style={[styles.inputWrap, error ? styles.inputWrapError : null]}
        onPress={() => setOpen(true)}
      >
        <Text
          style={[styles.input, !value ? { color: colors.inkFaint } : null]}
        >
          {value ? formatValue(value) : placeholder}
        </Text>
        <Text style={styles.chevron}>📅</Text>
      </Pressable>

      {open && Platform.OS === "ios" ? (
        <Modal transparent animationType="fade">
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setOpen(false)}
          >
            <View style={styles.modalSheet}>
              <Text style={styles.modalTitle}>{label}</Text>
              <DateTimePicker
                value={value ?? new Date()}
                mode={mode}
                display="spinner"
                onChange={handleChange}
              />
              <Pressable
                style={styles.modalCloseBtn}
                onPress={() => setOpen(false)}
              >
                <Text style={styles.modalCloseBtnText}>Listo</Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      ) : null}

      {open && Platform.OS === "android" ? (
        <DateTimePicker
          value={value ?? new Date()}
          mode={mode}
          display="default"
          onChange={handleChange}
        />
      ) : null}
    </FieldWrapper>
  );
}

/* ============================================================== */
/* 6. BOTONES (Agregar, Buscar, Cancelar, etc.)                    */
/* ============================================================== */
type FormButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
  icon?: string; // texto/emoji simple, ej: "＋", "🔍"
};

export function FormButton({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
}: FormButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={[
        buttonStyles.base,
        buttonStyles[variant],
        isDisabled && buttonStyles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === "primary" || variant === "danger"
              ? "#fff"
              : colors.accent
          }
        />
      ) : (
        <>
          {icon ? (
            <Text
              style={[
                buttonStyles.text,
                buttonStyles[`text_${variant}` as keyof typeof buttonStyles],
              ]}
            >
              {icon}
            </Text>
          ) : null}
          <Text
            style={[
              buttonStyles.text,
              buttonStyles[`text_${variant}` as keyof typeof buttonStyles],
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

/* ============================================================== */
/* STYLES                                                           */
/* ============================================================== */
const styles = StyleSheet.create({
  field: { gap: 6 },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.inkMuted,
    letterSpacing: 0.2,
  },
  required: { color: colors.danger },
  helperText: { fontSize: 12, color: colors.inkFaint },
  errorText: { fontSize: 12, color: colors.danger, fontWeight: "600" },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.bg,
    paddingHorizontal: 14,
  },
  inputWrapError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  inputWrapMultiline: { alignItems: "flex-start" },
  affix: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.inkFaint,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: colors.ink,
    paddingVertical: 12,
  },
  inputMultiline: {
    minHeight: 84,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  chevron: { fontSize: 14, color: colors.inkFaint, marginLeft: 8 },

  // Select modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 32, 29, 0.45)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
    gap: 8,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.ink,
    marginBottom: 8,
  },
  modalOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  modalOptionSelected: { backgroundColor: colors.accentSoft },
  modalOptionText: { fontSize: 15, color: colors.ink, fontWeight: "500" },
  modalOptionTextSelected: { color: colors.accent, fontWeight: "700" },
  checkMark: { color: colors.accent, fontWeight: "800" },
  modalCloseBtn: {
    marginTop: 12,
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalCloseBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  chipEmptyText: {
    fontSize: 14,
    color: colors.inkFaint,
    paddingVertical: 16,
    textAlign: "center",
  },

  // Checkbox
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  checkboxMark: { color: "#fff", fontSize: 13, fontWeight: "800" },
  checkLabel: { fontSize: 14.5, fontWeight: "600", color: colors.ink },

  // Radio
  radioRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: { borderColor: colors.accent },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  radioLabel: { fontSize: 14.5, fontWeight: "600", color: colors.ink },
});

const buttonStyles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 12,
    minHeight: 48,
  },
  primary: { backgroundColor: colors.accent },
  secondary: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentSoftBorder,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  ghost: { backgroundColor: "transparent" },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.5 },

  text: { fontSize: 15, fontWeight: "700" },
  text_primary: { color: "#fff" },
  text_secondary: { color: colors.accent },
  text_outline: { color: colors.ink },
  text_ghost: { color: colors.inkMuted },
  text_danger: { color: "#fff" },
});
