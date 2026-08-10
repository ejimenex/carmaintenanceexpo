import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { apiService } from "@/services/apiFetch";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type LoginData = {
  lastLogin: string | null;
  quantity: number;
  language: string;
};

type FirstLoginWelcomeProps = {
  onGoToSettings: () => void;
};

export default function FirstLoginWelcome({
  onGoToSettings,
}: FirstLoginWelcomeProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [loginData, setLoginData] = useState<LoginData | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadLoginData = async () => {
      try {
        const response = await apiService.getLoginData();

        if (!mounted || !response) {
          return;
        }

        setLoginData(response);

        // Show onboarding welcome only when configuration is missing.
        setVisible(!response.hasConfiguration);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadLoginData();

    return () => {
      mounted = false;
    };
  }, []);

  const handleGoToSettings = () => {
    setVisible(false);
    onGoToSettings();
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color="#2563EB" />
      </View>
    );
  }

  return (
    <Modal animationType="fade" transparent visible={visible}>
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setVisible(false)}
        />

        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
              borderColor: isDark ? "#334155" : "#E2E8F0",
            },
          ]}
        >
          <View style={styles.headerRow}>
            <View style={styles.iconWrap}>
              <Ionicons name="sparkles-outline" size={22} color="#0EA5E9" />
            </View>
            <Text
              style={[
                styles.title,
                { color: isDark ? Colors.dark.text : Colors.light.text },
              ]}
            >
              Bienvenido a ClinicCar
            </Text>
          </View>

          <Text
            style={[styles.message, { color: isDark ? "#CBD5E1" : "#475569" }]}
          >
            Detectamos tu primer ingreso. Antes de usar el sistema, configura
            los parametros basicos para asegurar un funcionamiento correcto.
          </Text>

          <Text
            style={[styles.meta, { color: isDark ? "#94A3B8" : "#64748B" }]}
          >
            Ingresos registrados: {loginData?.quantity ?? 0} | Idioma sugerido:{" "}
            {loginData?.language || "es"}
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setVisible(false)}
            >
              <Text style={styles.secondaryButtonText}>Luego</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleGoToSettings}
            >
              <Text style={styles.primaryButtonText}>Configurar ahora</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 20,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.42)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    shadowColor: "#0F172A",
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E0F2FE",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  meta: {
    fontSize: 12,
    marginBottom: 16,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  secondaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
  },
  secondaryButtonText: {
    color: "#0F172A",
    fontWeight: "700",
  },
  primaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#0EA5E9",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
