import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import { translatedWorkshopModuleService } from "@/services/translatedModulesService";
import { vehicleFuelService } from "@/services/vehicleFuelService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type FuelFormValues = {
  tradeId: string;
  mileage: string;
  quantity: string;
  totalCost: string;
  notes: string;
};

// ---- Design tokens ----------------------------------------------------
// A small, self-contained token set so this screen reads as one deliberate
// system rather than a patchwork of ad-hoc styles.
const colors = {
  bg: "#F5F7F7",
  card: "#FFFFFF",
  border: "#E6EBEA",
  ink: "#10201D",
  inkMuted: "#5B6B67",
  inkFaint: "#93A19D",
  accent: "#0E7C6B", // deep pump-teal — nods to a fuel gauge needle
  accentSoft: "#E4F2EF",
  accentSoftBorder: "#BFE3DB",
  danger: "#B3261E",
};

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 24,
  },

  // Header
  pageHeader: {
    gap: 4,
  },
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
  pageSubtitle: {
    fontSize: 14,
    color: colors.inkMuted,
    marginTop: 2,
  },

  // Section
  section: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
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
    // soft elevation
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },

  // Trade chips
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.inkMuted,
  },
  chipTextSelected: {
    color: colors.accent,
  },
  chipEmptyText: {
    fontSize: 14,
    color: colors.inkFaint,
    paddingVertical: 4,
  },

  // Fields
  field: {
    gap: 6,
  },
  fieldRow: {
    flexDirection: "row",
    gap: 12,
  },
  fieldFlex: {
    flex: 1,
    gap: 6,
  },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.inkMuted,
    letterSpacing: 0.2,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.bg,
    paddingHorizontal: 14,
  },
  inputWrapFocusable: {
    // kept separate so focus styling could be added later without
    // touching the base definition
  },
  inputPrefix: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.inkFaint,
    marginRight: 4,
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
  helperText: {
    fontSize: 12,
    color: colors.inkFaint,
  },

  loadingRow: {
    paddingVertical: 8,
  },
});

export default function AddVehicleFuelScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const vehicleId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [values, setValues] = useState<FuelFormValues>({
    tradeId: "",
    mileage: "",
    quantity: "",
    totalCost: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [loadingTrades, setLoadingTrades] = useState(false);
  const [trades, setTrades] = useState<{ label: string; value: string }[]>([]);

  const isValid = useMemo(
    () =>
      values.tradeId &&
      Number(values.quantity) > 0 &&
      Number(values.totalCost) > 0,
    [values.tradeId, values.quantity, values.totalCost],
  );

  useEffect(() => {
    void loadTrades();
  }, []);

  async function loadTrades() {
    setLoadingTrades(true);
    try {
      const response =
        await translatedWorkshopModuleService.getOnlyFuelStationLabelValue();
      if (response.success) {
        setTrades(response.data || []);
      } else {
        showErrorAlert("Error", response.message ?? "Could not load trades");
      }
    } catch {
      showErrorAlert("Error", "Could not load trades");
    } finally {
      setLoadingTrades(false);
    }
  }

  async function onSubmit() {
    if (!vehicleId) {
      return;
    }

    if (!isValid) {
      showErrorAlert(
        "Validation",
        "Trade, quantity and total cost are required",
      );
      return;
    }

    setLoading(true);
    try {
      const mileageValue = values.mileage.trim()
        ? Number(values.mileage)
        : null;
      const quantityValue = Number(values.quantity);

      const response = await vehicleFuelService.createVehicleFuel({
        vehicleId,
        tradeId: values.tradeId,
        mileage: mileageValue,
        quantity: quantityValue,
        totalCost: Number(values.totalCost),
        notes: values.notes,
      });

      if (response.success) {
        showSuccessAlert("Success", "Fuel record created successfully");
        router.replace(`/vehicles/fuel/list/${vehicleId}` as never);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not create fuel record",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not create fuel record");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.pageHeader}>
          <Text style={s.eyebrow}>Fuel log</Text>
          <Text style={s.pageTitle}>New fuel record</Text>
          <Text style={s.pageSubtitle}>
            Register fuel cost for this vehicle
          </Text>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>Trade</Text>
          </View>
          <View style={s.card}>
            {loadingTrades ? (
              <View style={s.loadingRow}>
                <ActivityIndicator color={colors.accent} />
              </View>
            ) : trades.length === 0 ? (
              <Text style={s.chipEmptyText}>No trades available</Text>
            ) : (
              <View style={s.chipRow}>
                {trades.map((trade) => {
                  const selected = values.tradeId === trade.value;
                  return (
                    <Pressable
                      key={trade.value}
                      style={[s.chip, selected && s.chipSelected]}
                      onPress={() =>
                        setValues((prev) => ({ ...prev, tradeId: trade.value }))
                      }
                    >
                      <Text
                        style={[s.chipText, selected && s.chipTextSelected]}
                      >
                        {trade.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <View style={s.sectionAccentBar} />
            <Text style={s.sectionLabel}>Details</Text>
          </View>
          <View style={s.card}>
            <View style={s.field}>
              <Text style={s.label}>MILEAGE</Text>
              <View style={s.inputWrap}>
                <TextInput
                  value={values.mileage}
                  onChangeText={(v) =>
                    setValues((prev) => ({
                      ...prev,
                      mileage: v.replace(/\D/g, ""),
                    }))
                  }
                  style={s.input}
                  placeholder="0"
                  placeholderTextColor={colors.inkFaint}
                  keyboardType="number-pad"
                />
                <Text style={s.inputPrefix}>km</Text>
              </View>
            </View>

            <View style={s.fieldRow}>
              <View style={s.fieldFlex}>
                <Text style={s.label}>QUANTITY</Text>
                <View style={s.inputWrap}>
                  <TextInput
                    value={values.quantity}
                    onChangeText={(v) =>
                      setValues((prev) => ({
                        ...prev,
                        quantity: v.replace(/[^0-9.]/g, ""),
                      }))
                    }
                    style={s.input}
                    placeholder="0"
                    placeholderTextColor={colors.inkFaint}
                    keyboardType="decimal-pad"
                  />
                  <Text style={s.inputPrefix}>L</Text>
                </View>
              </View>

              <View style={s.fieldFlex}>
                <Text style={s.label}>TOTAL COST</Text>
                <View style={s.inputWrap}>
                  <Text style={s.inputPrefix}>$</Text>
                  <TextInput
                    value={values.totalCost}
                    onChangeText={(v) =>
                      setValues((prev) => ({ ...prev, totalCost: v }))
                    }
                    style={s.input}
                    placeholder="0.00"
                    placeholderTextColor={colors.inkFaint}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </View>

            <View style={s.field}>
              <Text style={s.label}>NOTES</Text>
              <View style={s.inputWrap}>
                <TextInput
                  value={values.notes}
                  onChangeText={(v) =>
                    setValues((prev) => ({ ...prev, notes: v }))
                  }
                  style={[s.input, s.inputMultiline]}
                  placeholder="Optional notes"
                  placeholderTextColor={colors.inkFaint}
                  multiline
                />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText="Save"
        saveButtonDisabled={!isValid}
        saveButtonLoading={loading}
        customBackRoute={`/vehicles/fuel/list/${vehicleId}`}
        onSave={() => void onSubmit()}
      />
    </SafeAreaView>
  );
}
