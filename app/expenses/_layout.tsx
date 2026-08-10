import HeaderBrand from "@/components/HeaderBrand";
import { Stack } from "expo-router";

export default function ExpensesLayout() {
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
      <Stack.Screen name="index" options={{ title: "Gastos" }} />
      <Stack.Screen name="add" options={{ title: "Agregar gasto" }} />
    </Stack>
  );
}
