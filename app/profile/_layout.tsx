import HeaderBrand from "../../components/HeaderBrand";
import { Stack } from "expo-router";
import React from "react";

export default function ProfileLayout() {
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
      <Stack.Screen
        name="index"
        options={{ title: "Preferencias de Usuario" }}
      />
    </Stack>
  );
}
