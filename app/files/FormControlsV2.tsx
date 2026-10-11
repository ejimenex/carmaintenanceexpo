import { Ionicons } from "@expo/vector-icons";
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

import { colors } from "./FormControls";

/**
 * ------------------------------------------------------------------
 * FORM CONTROLS V2 - pilot
 * Grouped-list style (iOS Settings / fintech-app look): borderless
 * inputs, rows separated by hairline dividers inside a single card.
 * Deliberately kept separate from FormControls.tsx so this can be
 * trialled on one screen before replacing the shared kit everywhere.
 * ------------------------------------------------------------------
 */

/* ============================================================== */
/* SECTION CARD                                                    */
/* ============================================================== */
export function SectionCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

/* ============================================================== */
/* ROW SHELL (shared chrome: label, divider, error)                */
/* ============================================================== */
type RowShellProps = {
  label: string;
  required?: boolean;
  error?: string;
  last?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
};

function RowShell({ label, required, error, last, onPress, children }: RowShellProps) {
  const content = (
    <>
      <Text style={[styles.rowLabel, error ? styles.rowLabelError : null]}>
        {label.toUpperCase()}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      {children}
      {error ? <Text style={styles.rowError}>{error}</Text> : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        style={[styles.row, !last && styles.rowDivider]}
        onPress={onPress}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[styles.row, !last && styles.rowDivider]}>{content}</View>;
}

/* ============================================================== */
/* TEXT FIELD ROW                                                  */
/* ============================================================== */
type TextFieldRowProps = TextInputProps & {
  label: string;
  required?: boolean;
  error?: string;
  last?: boolean;
  suffix?: string;
};

export function TextFieldRow({
  label,
  required,
  error,
  last,
  suffix,
  style,
  ...inputProps
}: TextFieldRowProps) {
  return (
    <RowShell label={label} required={required} error={error} last={last}>
      <View style={styles.valueRow}>
        <TextInput
          placeholderTextColor={colors.inkFaint}
          underlineColorAndroid="transparent"
          style={[
            styles.input,
            Platform.OS === "web" ? ({ outlineStyle: "none" } as any) : null,
            style,
          ]}
          {...inputProps}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </RowShell>
  );
}

/* ============================================================== */
/* SELECT FIELD ROW (bottom-sheet picker, same shell as text rows) */
/* ============================================================== */
export type SelectRowOption = { label: string; value: string };

type SelectFieldRowProps = {
  label: string;
  value: string;
  options: SelectRowOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  loading?: boolean;
  last?: boolean;
};

export function SelectFieldRow({
  label,
  value,
  options,
  onChange,
  placeholder = "Seleccionar",
  required,
  error,
  loading,
  last,
}: SelectFieldRowProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <>
      <RowShell
        label={label}
        required={required}
        error={error}
        last={last}
        onPress={() => setOpen(true)}
      >
        <View style={styles.valueRow}>
          <Text
            style={[styles.input, !selected ? { color: colors.inkFaint } : null]}
            numberOfLines={1}
          >
            {selected ? selected.label : placeholder}
          </Text>
          <Ionicons name="chevron-down" size={16} color={colors.inkFaint} />
        </View>
      </RowShell>

      <Modal visible={open} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{label}</Text>
            {loading ? (
              <ActivityIndicator color={colors.accent} style={{ margin: 20 }} />
            ) : options.length === 0 ? (
              <Text style={styles.modalEmptyText}>No hay opciones disponibles</Text>
            ) : (
              <FlatList
                data={options}
                keyExtractor={(item) => item.value}
                style={{ maxHeight: 340 }}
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
                        <Ionicons name="checkmark" size={18} color={colors.accent} />
                      ) : null}
                    </Pressable>
                  );
                }}
              />
            )}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

/* ============================================================== */
/* DATE FIELD ROW (same shell, native date/time picker)            */
/* ============================================================== */
type DateFieldRowProps = {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  mode?: "date" | "time" | "datetime";
  required?: boolean;
  error?: string;
  placeholder?: string;
  last?: boolean;
};

export function DateFieldRow({
  label,
  value,
  onChange,
  mode = "date",
  required,
  error,
  placeholder = "Seleccionar fecha",
  last,
}: DateFieldRowProps) {
  const [open, setOpen] = useState(false);

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") {
      setOpen(false);
    }
    if (event.type === "set" && selected) {
      onChange(selected);
    }
  }

  function formatValue(date: Date) {
    if (mode === "time") {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    if (mode === "datetime") {
      return date.toLocaleString();
    }
    return date.toLocaleDateString();
  }

  return (
    <>
      <RowShell
        label={label}
        required={required}
        error={error}
        last={last}
        onPress={() => setOpen(true)}
      >
        <View style={styles.valueRow}>
          <Text style={[styles.input, !value ? { color: colors.inkFaint } : null]}>
            {value ? formatValue(value) : placeholder}
          </Text>
          <Ionicons name="calendar-outline" size={16} color={colors.inkFaint} />
        </View>
      </RowShell>

      {open && Platform.OS === "ios" ? (
        <Modal transparent animationType="fade">
          <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
            <View style={styles.modalSheet}>
              <Text style={styles.modalTitle}>{label}</Text>
              <DateTimePicker
                value={value ?? new Date()}
                mode={mode}
                display="spinner"
                onChange={handleChange}
              />
              <Pressable style={styles.modalCloseBtn} onPress={() => setOpen(false)}>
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
    </>
  );
}

/* ============================================================== */
/* STYLES                                                           */
/* ============================================================== */
const styles = StyleSheet.create({
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.inkMuted,
    letterSpacing: 0.3,
    textTransform: "uppercase",
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    overflow: "hidden",
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  row: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    gap: 4,
    minHeight: 54,
    justifyContent: "center",
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1F0",
  },
  rowLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.inkFaint,
    letterSpacing: 0.4,
  },
  rowLabelError: {
    color: colors.danger,
  },
  required: {
    color: colors.danger,
  },
  rowError: {
    fontSize: 12,
    color: colors.danger,
    fontWeight: "600",
    marginTop: 2,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: colors.ink,
    padding: 0,
    margin: 0,
  },
  suffix: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.inkFaint,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 32, 29, 0.45)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
  modalEmptyText: {
    fontSize: 14,
    color: colors.inkFaint,
    paddingVertical: 16,
    textAlign: "center",
  },
  modalOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  modalOptionSelected: {
    backgroundColor: colors.accentSoft,
  },
  modalOptionText: {
    fontSize: 15,
    color: colors.ink,
    fontWeight: "500",
  },
  modalOptionTextSelected: {
    color: colors.accent,
    fontWeight: "700",
  },
  modalCloseBtn: {
    marginTop: 12,
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
  },
  modalCloseBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
