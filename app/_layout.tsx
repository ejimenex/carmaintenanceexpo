import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { AppAlertsHost } from "@/components/AppAlertsHost";
import { AppThemeProvider, useAppTheme } from "@/contexts/AppThemeContext";
import { I18nProvider } from "@/contexts/I18nContext";
import { translateAppText } from "@/i18n/runtime";
import { apiService } from "@/services/apiFetch";
import { showInfoAlert } from "@/services/appAlert";
import HeaderBrand from "../components/HeaderBrand";

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <AppThemeProvider>
      <I18nProvider>
        <RootNavigator />
      </I18nProvider>
    </AppThemeProvider>
  );
}

function RootNavigator() {
  const { resolvedColorScheme } = useAppTheme();
  const router = useRouter();

  useEffect(() => {
    apiService.setSessionExpiredHandler(() => {
      router.replace("/login");
      showInfoAlert("CarClinic", translateAppText("SessionExpired"));
    });
    return () => apiService.setSessionExpiredHandler(null);
  }, [router]);

  return (
    <ThemeProvider
      value={resolvedColorScheme === "dark" ? DarkTheme : DefaultTheme}
    >
      <Stack
        screenOptions={{
          headerTitle: () => <HeaderBrand />,
          headerTitleAlign: "center",
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor:
              resolvedColorScheme === "dark" ? "#0F172A" : "#FFFFFF",
          },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard" options={{ title: "Dashboard" }} />
        <Stack.Screen name="workshops" options={{ headerShown: false }} />
        <Stack.Screen name="vehicles" options={{ headerShown: false }} />
        <Stack.Screen name="maintenances" options={{ headerShown: false }} />
        <Stack.Screen name="expenses" options={{ headerShown: false }} />
        <Stack.Screen
          name="maintenances/add"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="notifications" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <AppAlertsHost />
      <StatusBar style={resolvedColorScheme === "dark" ? "light" : "dark"} />
    </ThemeProvider>
  );
}
