import { PRIVACY_POLICY_URL, TERMS_URL } from "@/config/auth";
import { useI18n } from "@/contexts/I18nContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { translateAppText } from "@/i18n/runtime";
import { apiService } from "@/services/apiFetch";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function LoginScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const isDark = useColorScheme() === "dark";
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const legalLinks = [
    { label: t("login.terms"), url: TERMS_URL },
    { label: t("login.privacy"), url: PRIVACY_POLICY_URL },
  ].filter((link) => link.url);

  const handleGoogleLogin = async () => {
    setError("");
    setIsLoading(true);
    try {
      if (await apiService.loginWithGoogle()) {
        router.replace("/(tabs)");
      }
    } catch (loginError: any) {
      setError(translateAppText(loginError?.message) || t("login.error"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={
        isDark
          ? ["#1a1a2e", "#16213e", "#0f3460"]
          : ["#667eea", "#764ba2", "#f093fb"]
      }
      style={styles.screen}
    >
      <SafeAreaView style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="construct" size={60} color="white" />
          </View>
          <Text style={styles.title}>ClinicCar</Text>
          <Text style={styles.subtitle}>{t("login.subtitle")}</Text>
        </View>

        {!!error && (
          <View style={styles.errorContainer} accessibilityRole="alert">
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Pressable
          style={[styles.googleButton, isLoading && styles.googleButtonDisabled]}
          accessibilityRole="button"
          onPress={() => void handleGoogleLogin()}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#1F1F1F" />
          ) : (
            <Ionicons name="logo-google" size={20} color="#DB4437" />
          )}
          <Text style={styles.googleButtonText}>
            {isLoading ? t("login.loading") : t("login.google")}
          </Text>
        </Pressable>

        {legalLinks.length > 0 && (
          <View style={styles.legal}>
            <Text style={styles.legalText}>{t("login.legal")}</Text>
            {legalLinks.map((link) => (
              <Pressable
                key={link.url}
                accessibilityRole="link"
                onPress={() => void Linking.openURL(link.url)}
              >
                <Text style={[styles.legalText, styles.legalLink]}>
                  {link.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    marginHorizontal: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "white",
    textAlign: "center",
    lineHeight: 22,
  },
  errorContainer: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
  },
  errorText: {
    color: "#991B1B",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    minHeight: 54,
    borderRadius: 12,
    backgroundColor: "white",
  },
  googleButtonDisabled: {
    opacity: 0.8,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F1F1F",
  },
  legal: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: 8,
    marginTop: 24,
  },
  legalText: {
    fontSize: 13,
    lineHeight: 22,
    color: "white",
  },
  legalLink: {
    textDecorationLine: "underline",
  },
});
