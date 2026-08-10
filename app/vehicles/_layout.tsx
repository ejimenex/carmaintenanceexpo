import HeaderBrand from "@/components/HeaderBrand";
import { useI18n } from "@/contexts/I18nContext";
import { Stack } from "expo-router";
import React from "react";

export default function VehiclesLayout() {
  const { t } = useI18n();

  return (
    <Stack
      screenOptions={{
        headerTitle: () => <HeaderBrand />,
        headerTitleAlign: "center",
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: "#FFFFFF",
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: t("vehicles.title") }} />
      <Stack.Screen name="add" options={{ title: t("vehicles.newTitle") }} />
      <Stack.Screen name="edit/[id]" options={{ title: t("vehicles.editTitle") }} />
      <Stack.Screen
        name="detail/[id]"
        options={{ title: t("vehicles.details") }}
      />
      <Stack.Screen
        name="history/[id]"
        options={{ title: t("vehicles.history") }}
      />
      <Stack.Screen
        name="dashboard/[id]"
        options={{ title: t("vehicles.dashboard") }}
      />
      <Stack.Screen name="fuel" options={{ headerShown: false }} />
    </Stack>
  );
}
