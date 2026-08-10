import { Ionicons } from "@expo/vector-icons";
import { useI18n } from "@/contexts/I18nContext";
import { useRouter } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from "react-native";

type Props = {
  showBackButton?: boolean;
  showHomeButton?: boolean;
  showSaveButton?: boolean;
  saveButtonText?: string;
  saveButtonDisabled?: boolean;
  saveButtonLoading?: boolean;
  backButtonText?: string;
  homeButtonText?: string;
  customBackRoute?: string;
  onSave?: () => void;
  onBack?: () => void;
  onHome?: () => void;
};

export default function AppFooterComponent({
  showBackButton = true,
  showHomeButton = true,
  showSaveButton = false,
  saveButtonText,
  saveButtonDisabled = false,
  saveButtonLoading = false,
  backButtonText,
  homeButtonText,
  customBackRoute,
  onSave,
  onBack,
  onHome,
}: Props) {
  const router = useRouter();
  const { t } = useI18n();

  const resolvedSaveButtonText = saveButtonText ?? t("footer.save");
  const resolvedBackButtonText = backButtonText ?? t("footer.back");
  const resolvedHomeButtonText = homeButtonText ?? t("footer.home");

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

    if (customBackRoute) {
      router.replace(customBackRoute as never);
      return;
    }

    router.back();
  };

  const handleHome = () => {
    if (onHome) {
      onHome();
      return;
    }

    router.replace("/(tabs)" as never);
  };

  const handleSave = () => {
    if (!saveButtonDisabled && !saveButtonLoading && onSave) {
      onSave();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {showBackButton ? (
          <Pressable
            style={[styles.button, styles.backButton]}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel={resolvedBackButtonText}
          >
            <Ionicons name="arrow-back-outline" size={20} color="#475569" />
          </Pressable>
        ) : (
          <View style={styles.sideSpacer} />
        )}

        <View style={styles.centerActions}>
          {showHomeButton ? (
            <Pressable
              style={[styles.button, styles.homeButton]}
              onPress={handleHome}
              accessibilityRole="button"
              accessibilityLabel={resolvedHomeButtonText}
            >
              <Ionicons name="home-outline" size={18} color="#2563EB" />
            </Pressable>
          ) : null}
        </View>

        {showSaveButton ? (
          <Pressable
            style={[
              styles.button,
              styles.saveButton,
              (saveButtonDisabled || saveButtonLoading) &&
                styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={saveButtonDisabled || saveButtonLoading}
            accessibilityRole="button"
            accessibilityLabel={resolvedSaveButtonText}
          >
            {saveButtonLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color="#FFFFFF"
              />
            )}
          </Pressable>
        ) : (
          <View style={styles.sideSpacer} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
    minHeight: 64,
  },
  centerActions: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sideSpacer: {
    width: 44,
  },
  button: {
    width: 42,
    height: 42,
    borderRadius: 21,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  homeButton: {
    borderWidth: 1,
    borderColor: "#BFDBFE",
    backgroundColor: "#EFF6FF",
  },
  saveButton: {
    backgroundColor: "#2563EB",
  },
  saveButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
});
