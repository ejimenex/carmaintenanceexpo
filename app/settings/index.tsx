import { SETTINGS_SECTIONS } from "@/components/settings/settingsCatalog";
import { useAppTheme } from "@/contexts/AppThemeContext";
import { useI18n } from "@/contexts/I18nContext";
import { useRouter } from "expo-router";
import React from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

export default function SettingsScreen() {
  const router = useRouter();
  const { language, setLanguage, t } = useI18n();
  const { isDarkMode, toggleDarkMode } = useAppTheme();

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t("settings.title")}</Text>
        <Text style={styles.subtitle}>{t("settings.subtitle")}</Text>

        <View style={styles.langRow}>
          <Pressable
            style={[styles.langChip, language === "es" && styles.langChipSelected]}
            onPress={() => void setLanguage("es")}
          >
            <Text
              style={[styles.langChipText, language === "es" && styles.langChipTextSelected]}
            >
              ES
            </Text>
          </Pressable>
          <Pressable
            style={[styles.langChip, language === "en" && styles.langChipSelected]}
            onPress={() => void setLanguage("en")}
          >
            <Text
              style={[styles.langChipText, language === "en" && styles.langChipTextSelected]}
            >
              EN
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t("settings.theme.title")}</Text>
          <View style={styles.themeRow}>
            <View style={styles.itemTextWrap}>
              <Text style={styles.itemTitle}>{t("settings.theme.darkMode")}</Text>
              <Text style={styles.itemDescription}>{t("settings.theme.darkModeHint")}</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={() => void toggleDarkMode()}
              trackColor={{ false: "#CBD5E1", true: "#93C5FD" }}
              thumbColor={isDarkMode ? "#2563EB" : "#FFFFFF"}
            />
          </View>
        </View>

        {SETTINGS_SECTIONS.map((section) => (
          <View key={section.id} style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{section.title}</Text>

            {section.features.map((feature) => (
              <Pressable
                key={feature.id}
                style={styles.item}
                onPress={() =>
                  router.push({
                    pathname: "/settings/[feature]",
                    params: { feature: feature.id },
                  })
                }
              >
                <View style={styles.itemTextWrap}>
                  <Text style={styles.itemTitle}>{feature.title}</Text>
                  <Text style={styles.itemDescription}>{feature.description}</Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#475569",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
    gap: 8,
  },
  langRow: {
    flexDirection: "row",
    gap: 8,
  },
  langChip: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FFFFFF",
  },
  langChipSelected: {
    borderColor: "#2563EB",
    backgroundColor: "#DBEAFE",
  },
  langChipText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
  },
  langChipTextSelected: {
    color: "#1D4ED8",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
  },
  itemTextWrap: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  itemDescription: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 16,
  },
  arrow: {
    fontSize: 24,
    color: "#94A3B8",
    marginTop: -2,
  },
});
