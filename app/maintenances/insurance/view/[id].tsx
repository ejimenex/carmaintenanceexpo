import { FormButton, colors } from "@/app/files/FormControls";
import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert } from "@/services/appAlert";
import { translatedProcessInsuranceDetailModuleService } from "@/services/translatedModulesService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type InsuranceViewItem = {
  id?: string | null;
  policyNumber?: string | null;
  coverageStartDate?: string | null;
  coverageEndDate?: string | null;
  amount?: number | null;
  currency?: string | null;
  processHeaderId?: string | null;
  headerId?: string | null;
};

function formatDate(value?: string | null): string {
  if (!value) {
    return "N/A";
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "N/A" : parsed.toLocaleDateString();
}

function formatAmount(value?: number | null): string {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount.toFixed(2) : "0.00";
}

export default function ViewInsuranceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const detailId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [item, setItem] = useState<InsuranceViewItem | null>(null);

  useEffect(() => {
    void load();
  }, [detailId]);

  async function load() {
    if (!detailId) {
      return;
    }

    setLoading(true);
    try {
      const response =
        await translatedProcessInsuranceDetailModuleService.getById(detailId);
      if (response.success && response.data) {
        setItem(response.data as unknown as InsuranceViewItem);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudo cargar la póliza",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudo cargar la póliza");
    } finally {
      setLoading(false);
    }
  }

  const processHeaderId = item?.processHeaderId ?? item?.headerId ?? "";

  if (loading) {
    return (
      <SafeAreaView style={s.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.pageHeader}>
          <Text style={s.eyebrow}>INSU detail</Text>
          <Text style={s.pageTitle}>Detalle de la póliza</Text>
          <Text style={s.pageSubtitle}>
            Información de la cobertura del seguro.
          </Text>
        </View>

        <View style={localStyles.card}>
          <View style={localStyles.iconWrap}>
            <Ionicons
              name="shield-checkmark-outline"
              size={26}
              color={colors.accent}
            />
          </View>
          <Text style={localStyles.policyNumber}>
            Póliza {item?.policyNumber || "N/A"}
          </Text>
          <Text style={localStyles.amount}>
            {formatAmount(item?.amount)} {item?.currency || ""}
          </Text>

          <View style={localStyles.rowsWrap}>
            <View style={localStyles.row}>
              <Text style={localStyles.rowLabel}>Inicio de cobertura</Text>
              <Text style={localStyles.rowValue}>
                {formatDate(item?.coverageStartDate)}
              </Text>
            </View>
            <View style={localStyles.row}>
              <Text style={localStyles.rowLabel}>Fin de cobertura</Text>
              <Text style={localStyles.rowValue}>
                {formatDate(item?.coverageEndDate)}
              </Text>
            </View>
            <View style={localStyles.row}>
              <Text style={localStyles.rowLabel}>Moneda</Text>
              <Text style={localStyles.rowValue}>
                {item?.currency || "N/A"}
              </Text>
            </View>
          </View>
        </View>

        {detailId ? (
          <FormButton
            label="Editar póliza"
            icon="✎"
            onPress={() =>
              router.push(`/maintenances/insurance/edit/${detailId}` as never)
            }
          />
        ) : null}
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute={
          processHeaderId
            ? `/maintenances/insurance/${processHeaderId}`
            : "/maintenances"
        }
      />
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: "center",
    gap: 6,
    shadowColor: "#0B1F1B",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  policyNumber: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.ink,
  },
  amount: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.accent,
    marginBottom: 6,
  },
  rowsWrap: {
    width: "100%",
    gap: 10,
    marginTop: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  rowLabel: {
    fontSize: 13,
    color: colors.inkMuted,
    fontWeight: "600",
  },
  rowValue: {
    fontSize: 14,
    color: colors.ink,
    fontWeight: "700",
  },
});
