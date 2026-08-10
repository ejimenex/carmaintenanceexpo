import HeaderBrand from "@/components/HeaderBrand";
import { Stack } from "expo-router";
import React from "react";

export default function VehicleFuelLayout() {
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
      <Stack.Screen name="list/[id]" options={{ title: "Fuel records" }} />
      <Stack.Screen name="add/[id]" options={{ title: "Add fuel" }} />
    </Stack>
  );
}
