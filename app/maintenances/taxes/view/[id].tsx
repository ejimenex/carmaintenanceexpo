import { colors, FormButton } from "@/app/files/FormControls";
import AppFooterComponent from "@/components/AppFooterComponent";
import { showErrorAlert } from "@/services/appAlert";
import { translatedProcessTaxeDetailModuleService } from "@/services/translatedModulesService";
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

type TaxViewItem = {
  id?: string | null;
  description?: string | null;
  amount?: number | null;
  currency?: string | null;
  processHeaderId?: string | null;
  headerId?: string | null;
};

function formatAmount(value?: number | null): string {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount.toFixed(2) : "0.00";
}

export default function ViewTaxScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const detailId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(false);
  const [item, setItem] = useState<TaxViewItem | null>(null);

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
        await translatedProcessTaxeDetailModuleService.getById(detailId);
      if (response.success && response.data) {
        setItem(response.data as unknown as TaxViewItem);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudo cargar el impuesto",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudo cargar el impuesto");
    } finally {
      setLoading(false);
    }
  }

  const processHeaderId = item?.processHeaderId ?? item?.headerId ?? "";

  if (loading) {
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
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>TAXE detail</Text>
          <Text style={styles.title}>Detalle del impuesto</Text>
          <Text style={styles.subtitle}>
            Información del impuesto registrado.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons name="receipt-outline" size={26} color={colors.accent} />
          </View>
          <Text style={styles.description}>
            {item?.description || "Sin descripcion"}
          </Text>
          <Text style={styles.amount}>
            {formatAmount(item?.amount)} {item?.currency || ""}
          </Text>

          <View style={styles.rowsWrap}>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Moneda</Text>
              <Text style={styles.rowValue}>{item?.currency || "N/A"}</Text>
            </View>
          </View>
        </View>

        {detailId ? (
          <FormButton
            label="Editar impuesto"
            icon="✎"
            onPress={() =>
              router.push(`/maintenances/taxes/edit/${detailId}` as never)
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
            ? `/maintenances/taxes/${processHeaderId}`
            : "/maintenances"
        }
      />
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
    gap: 18,
  },
  header: {
    gap: 2,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.accent,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
  },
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
  description: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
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
