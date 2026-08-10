import HeaderBrand from "../../components/HeaderBrand";
import { Stack } from "expo-router";
import React from "react";

export default function WorkshopsLayout() {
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
      <Stack.Screen name="index" options={{ title: "Workshops" }} />
      <Stack.Screen name="nearby" options={{ title: "Comercios cerca de mi" }} />
      <Stack.Screen name="add" options={{ title: "Add workshop" }} />
      <Stack.Screen name="edit/[id]" options={{ title: "Edit workshop" }} />
      <Stack.Screen name="detail/[id]" options={{ title: "Workshop detail" }} />
    </Stack>
  );
}
