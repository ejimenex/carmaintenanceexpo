import { Colors } from "@/constants/Colors";
import { LanguageCode } from "@/i18n/translations";
import { useI18n } from "@/contexts/I18nContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { apiService } from "@/services/apiFetch";
import { showInfoAlert } from "@/services/appAlert";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import FirstLoginWelcome from "./FirstLoginWelcome";
import FooterComponent from "./FooterComponent";
import VehicleMenuComponent from "./VehicleMenuComponent";

function normalizeLoginLanguage(value?: string | null): LanguageCode | null {
  const normalized = value?.trim().toLowerCase();
  if (!normalized) {
    return null;
  }
  if (normalized.startsWith("en")) {
    return "en";
  }
  if (normalized.startsWith("es")) {
    return "es";
  }
  return null;
}

export default function MainMenuComponent() {
  const { t, setLanguage } = useI18n();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [activeFooterTab, setActiveFooterTab] = useState("dashboard");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadLoginData = async () => {
      const loginData = await apiService.getLoginData();
      if (!mounted || !loginData) {
        return;
      }

      if (loginData.userName) {
        setUserName(loginData.userName);
      }

      const accountLanguage = normalizeLoginLanguage(loginData.language);
      if (accountLanguage) {
        void setLanguage(accountLanguage);
      }
    };

    void loadLoginData();

    return () => {
      mounted = false;
    };
  }, [setLanguage]);

  const handleMenuOptionPress = (optionId: string) => {
    switch (optionId) {
      case "vehicles":
        router.push("/vehicles" as never);
        break;
      case "settings":
        router.push("/settings" as never);
        break;
      case "workshop":
        router.push("/workshops");
        break;
      case "maintenances":
        router.push("/maintenances" as never);
        break;
      case "expenses":
        router.push("/expenses" as never);
        break;
      case "reports":
        router.push("/dashboard");
        break;
      case "notifications":
        router.push("/notifications" as never);
        break;
      default:
        showInfoAlert(
          "Option Selected",
          `${optionId} functionality will be implemented here`,
        );
    }
  };

  const handleFooterTabPress = (tabId: string) => {
    setActiveFooterTab(tabId);

    switch (tabId) {
      case "dashboard":
        router.push("/dashboard");
        break;
      case "profile":
        router.push("/profile" as never);
        break;
      default:
        showInfoAlert(
          "Tab Selected",
          `${tabId} functionality will be implemented here`,
        );
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? Colors.dark.background
            : Colors.light.background,
        },
      ]}
    >
      <FirstLoginWelcome
        onGoToSettings={() => router.push("/settings" as never)}
      />
      <VehicleMenuComponent
        onOptionPress={handleMenuOptionPress}
        userName={userName}
      />
      <FooterComponent
        activeTab={activeFooterTab}
        onTabPress={handleFooterTabPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
