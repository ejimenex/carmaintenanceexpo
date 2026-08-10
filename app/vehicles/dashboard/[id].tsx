import AppFooterComponent from "@/components/AppFooterComponent";
import { vehicleStyles as s } from "@/components/vehicles/vehicleStyles";
import { showErrorAlert } from "@/services/appAlert";
import {
  VehicleDashboardData,
  vehicleService,
} from "@/services/vehicleService";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";

const EMPTY_DASHBOARD: VehicleDashboardData = {
  vehicleName: "",
  totalMaintenances: 0,
  totalCostPart: 0,
  totalCostFuel: 0,
  totalCostInsurance: 0,
  totalCostMaintenance: 0,
  totalCostTaxes: 0,
  lastUpdate: undefined,
};

export default function VehicleDashboardScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const vehicleId = Array.isArray(params.id) ? params.id[0] : params.id;

  const now = new Date();
  const [yearFrom, setYearFrom] = useState(String(now.getFullYear()));
  const [yearTo, setYearTo] = useState(String(now.getFullYear()));
  const [monthFrom, setMonthFrom] = useState("1");
  const [monthTo, setMonthTo] = useState(String(now.getMonth() + 1));

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<VehicleDashboardData>(EMPTY_DASHBOARD);

  const chartWidth = useMemo(
    () => Math.max(300, Dimensions.get("window").width - 44),
    [],
  );

  const parseSafeNumber = (input: string, fallback: number) => {
    const parsed = Number(input);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const buildParams = () => {
    const currentYear = now.getFullYear();
    return {
      yearFrom: parseSafeNumber(yearFrom, currentYear),
      yearTo: parseSafeNumber(yearTo, currentYear),
      monthFrom: Math.min(12, Math.max(1, parseSafeNumber(monthFrom, 1))),
      monthTo: Math.min(12, Math.max(1, parseSafeNumber(monthTo, now.getMonth() + 1))),
    };
  };

  const formatCurrency = (value: number) => {
    return `$${Number(value || 0).toFixed(2)}`;
  };

  const totalCost =
    Number(stats.totalCostPart || 0) +
    Number(stats.totalCostFuel || 0) +
    Number(stats.totalCostInsurance || 0) +
    Number(stats.totalCostMaintenance || 0) +
    Number(stats.totalCostTaxes || 0);

  const averageCost =
    stats.totalMaintenances > 0 ? totalCost / stats.totalMaintenances : 0;

  const pieData = [
    {
      name: "Parts",
      cost: Number(stats.totalCostPart || 0),
      color: "#2563EB",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Fuel",
      cost: Number(stats.totalCostFuel || 0),
      color: "#0284C7",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Insurance",
      cost: Number(stats.totalCostInsurance || 0),
      color: "#16A34A",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Workshop",
      cost: Number(stats.totalCostMaintenance || 0),
      color: "#EA580C",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Taxes",
      cost: Number(stats.totalCostTaxes || 0),
      color: "#DC2626",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
  ].filter((item) => item.cost > 0);

  const barData = {
    labels: ["Parts", "Fuel", "Ins.", "Maint.", "Taxes"],
    datasets: [
      {
        data: [
          Number(stats.totalCostPart || 0),
          Number(stats.totalCostFuel || 0),
          Number(stats.totalCostInsurance || 0),
          Number(stats.totalCostMaintenance || 0),
          Number(stats.totalCostTaxes || 0),
        ],
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: "#FFFFFF",
    backgroundGradientTo: "#FFFFFF",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(75, 85, 99, ${opacity})`,
    propsForBackgroundLines: {
      stroke: "#E5E7EB",
      strokeDasharray: "0",
    },
    barPercentage: 0.6,
  };

  const load = useCallback(
    async (isRefresh = false) => {
      if (!vehicleId) {
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const period = buildParams();
        const response = await vehicleService.getVehicleDashboard({
          vehicleId,
          ...period,
        });

        if (response.success && response.data) {
          setStats(response.data);
        } else {
          showErrorAlert(
            "Error",
            response.message ?? "Could not load vehicle dashboard",
          );
        }
      } catch {
        showErrorAlert("Error", "Could not load vehicle dashboard");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [vehicleId, yearFrom, yearTo, monthFrom, monthTo],
  );

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load]),
  );

  return (
    <View style={s.screen}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 96 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
          />
        }
      >
        <View style={s.pageHeader}>
          <View style={{ flex: 1 }}>
            <Text style={s.pageTitle}>Vehicle Dashboard</Text>
            <Text style={s.pageSubtitle}>{stats.vehicleName || "Vehicle"}</Text>
          </View>
        </View>

        <Text style={s.sectionLabel}>Period</Text>
        <View style={s.group}>
          <View style={s.field}>
            <Text style={s.label}>Year from</Text>
            <TextInput
              value={yearFrom}
              onChangeText={setYearFrom}
              keyboardType="numeric"
              style={s.input}
            />
          </View>
          <View style={s.field}>
            <Text style={s.label}>Year to</Text>
            <TextInput
              value={yearTo}
              onChangeText={setYearTo}
              keyboardType="numeric"
              style={s.input}
            />
          </View>
          <View style={s.field}>
            <Text style={s.label}>Month from</Text>
            <TextInput
              value={monthFrom}
              onChangeText={setMonthFrom}
              keyboardType="numeric"
              style={s.input}
            />
          </View>
          <View style={[s.field, s.fieldLast]}>
            <Text style={s.label}>Month to</Text>
            <TextInput
              value={monthTo}
              onChangeText={setMonthTo}
              keyboardType="numeric"
              style={s.input}
            />
          </View>
        </View>

        <View style={s.pageHeader}>
          <Pressable onPress={() => void load(false)}>
            <Text style={s.textAction}>Apply filters</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={s.centered}>
            <ActivityIndicator size="large" />
          </View>
        ) : (
          <>
            <View style={s.card}>
              <Text style={s.cardTitle}>Summary</Text>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>Maintenances</Text>
                <Text style={s.detailValue}>{stats.totalMaintenances}</Text>
              </View>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>Total cost</Text>
                <Text style={s.detailValue}>{formatCurrency(totalCost)}</Text>
              </View>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>Avg cost</Text>
                <Text style={s.detailValue}>{formatCurrency(averageCost)}</Text>
              </View>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>Last update</Text>
                <Text style={s.detailValue}>
                  {stats.lastUpdate ? new Date(stats.lastUpdate).toLocaleString() : "-"}
                </Text>
              </View>
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>Cost by category</Text>
              {pieData.length > 0 ? (
                <PieChart
                  data={pieData.map((item) => ({
                    ...item,
                    population: item.cost,
                  }))}
                  width={chartWidth}
                  height={220}
                  chartConfig={chartConfig}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="8"
                  absolute
                />
              ) : (
                <Text style={s.listMeta}>No cost data for selected period</Text>
              )}
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>Cost totals</Text>
              <BarChart
                data={barData}
                width={chartWidth}
                height={220}
                fromZero
                showValuesOnTopOfBars
                chartConfig={chartConfig}
              />
            </View>
          </>
        )}
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/vehicles"
      />
    </View>
  );
}
