import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { showErrorAlert, showInfoAlert } from "@/services/appAlert";
import { maintenanceService } from "@/services/maintenanceService";
import { DashboardStats } from "@/services/types";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";
import FooterComponent from "./FooterComponent";

const EMPTY_STATS: DashboardStats = {
  totalRequests: 0,
  pendingRequests: 0,
  completedRequests: 0,
  overdueRequests: 0,
  totalEquipment: 0,
  activeEquipment: 0,
  maintenanceDue: 0,
  totalMaintenances: 0,
  totalCost: 0,
  totalCostPart: 0,
  totalCostFuel: 0,
  totalCostTaxes: 0,
  totalCostInsurance: 0,
  totalCostMaintenance: 0,
  lastUpdate: new Date().toISOString(),
  recentActivity: [],
};

export default function DashboardComponent() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [activeFooterTab, setActiveFooterTab] = useState("home");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);

  const dashboardWidth = useMemo(
    () => Math.max(300, Dimensions.get("window").width - 44),
    [],
  );

  const normalizeStats = useCallback((raw: any): DashboardStats => {
    const source = raw?.data && typeof raw.data === "object" ? raw.data : raw;

    const coerceNumber = (value: any) => {
      const parsed = Number(value ?? 0);
      return Number.isFinite(parsed) ? parsed : 0;
    };

    return {
      totalRequests: coerceNumber(
        source?.totalRequests ?? source?.totalRequest ?? source?.requests,
      ),
      pendingRequests: coerceNumber(source?.pendingRequests ?? source?.pending),
      completedRequests: coerceNumber(
        source?.completedRequests ?? source?.completed,
      ),
      overdueRequests: coerceNumber(source?.overdueRequests ?? source?.overdue),
      totalEquipment: coerceNumber(source?.totalEquipment ?? source?.equipment),
      activeEquipment: coerceNumber(
        source?.activeEquipment ?? source?.equipmentActive,
      ),
      maintenanceDue: coerceNumber(
        source?.maintenanceDue ?? source?.dueMaintenance,
      ),
      totalMaintenances: coerceNumber(
        source?.totalMaintenances ?? source?.totalMaintenance,
      ),
      totalCostPart: coerceNumber(source?.totalCostPart),
      totalCostFuel: coerceNumber(source?.totalCostFuel),
      totalCostTaxes: coerceNumber(source?.totalCostTaxes),
      totalCostInsurance: coerceNumber(source?.totalCostInsurance),
      totalCostMaintenance: coerceNumber(source?.totalCostMaintenance),
      totalCost: coerceNumber(source?.totalCost),
      lastUpdate: source?.lastUpdate,
      recentActivity: Array.isArray(source?.recentActivity)
        ? source.recentActivity
        : [],
    };
  }, []);

  const loadDashboard = useCallback(
    async (isPullToRefresh = false) => {
      if (isPullToRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await maintenanceService.getMaintenanceStats();
        if (response.success) {
          setStats(normalizeStats(response.data));
        } else {
          showErrorAlert(
            "Error",
            response.message ?? "Could not load dashboard",
          );
        }
      } catch {
        showErrorAlert("Error", "Could not load dashboard");
      } finally {
        if (isPullToRefresh) {
          setRefreshing(false);
        } else {
          setLoading(false);
        }
      }
    },
    [normalizeStats],
  );

  useFocusEffect(
    useCallback(() => {
      void loadDashboard(false);
    }, [loadDashboard]),
  );

  const handleMenuOptionPress = (optionId: string) => {
    switch (optionId) {
      case "vehicles":
        router.push("/vehicles");
        break;
      case "settings":
        showInfoAlert(
          "Settings",
          "Settings functionality will be implemented here",
        );
        break;
      case "workshop":
        router.push("/workshops");
        break;
      case "maintenances":
        router.push("/maintenances" as never);
        break;
      case "reports":
        showInfoAlert(
          "Reports",
          "Reports and analytics functionality will be implemented here",
        );
        break;
      case "notifications":
        router.push("/notifications");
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

    // Handle footer tab selection
    switch (tabId) {
      case "home":
        // Already on home/dashboard
        break;
      case "search":
        showInfoAlert(
          "Search",
          "Search functionality will be implemented here",
        );
        break;
      case "profile":
        router.push("/profile");
        break;
      default:
        showInfoAlert(
          "Tab Selected",
          `${tabId} functionality will be implemented here`,
        );
    }
  };

  const totalMaintenances =
    stats.totalMaintenances && stats.totalMaintenances > 0
      ? stats.totalMaintenances
      : stats.totalRequests;

  const totalCost =
    stats.totalCost && stats.totalCost > 0
      ? stats.totalCost
      : (stats.totalCostPart || 0) +
        (stats.totalCostFuel || 0) +
        (stats.totalCostInsurance || 0) +
        (stats.totalCostMaintenance || 0) +
        (stats.totalCostTaxes || 0);

  const averageCostPerMaintenance =
    totalMaintenances > 0 ? totalCost / totalMaintenances : 0;

  const hasStatusData =
    stats.pendingRequests > 0 ||
    stats.completedRequests > 0 ||
    stats.overdueRequests > 0;

  const hasEquipmentData = stats.totalEquipment > 0;

  const statusBarData = {
    labels: ["Pending", "Done", "Overdue"],
    datasets: [
      {
        data: [
          stats.pendingRequests,
          stats.completedRequests,
          stats.overdueRequests,
        ],
      },
    ],
  };

  const equipmentBarData = {
    labels: ["Active", "Due", "Other"],
    datasets: [
      {
        data: [
          stats.activeEquipment,
          stats.maintenanceDue,
          Math.max(0, stats.totalEquipment - stats.activeEquipment),
        ],
      },
    ],
  };

  const costPieData = [
    {
      name: "Fuel",
      cost: stats.totalCostFuel || 0,
      color: "#0284C7",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Parts",
      cost: stats.totalCostPart || 0,
      color: "#7C3AED",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Workshop",
      cost: stats.totalCostMaintenance || 0,
      color: "#EA580C",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Insurance",
      cost: stats.totalCostInsurance || 0,
      color: "#16A34A",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
    {
      name: "Taxes",
      cost: stats.totalCostTaxes || 0,
      color: "#DC2626",
      legendFontColor: "#374151",
      legendFontSize: 12,
    },
  ].filter((item) => item.cost > 0);

  const hasCostData = costPieData.length > 0;

  const costBarData = {
    labels: ["Fuel", "Parts", "Workshop", "Insurance", "Taxes"],
    datasets: [
      {
        data: [
          stats.totalCostFuel || 0,
          stats.totalCostPart || 0,
          stats.totalCostMaintenance || 0,
          stats.totalCostInsurance || 0,
          stats.totalCostTaxes || 0,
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

  const formatCurrency = (value: number) => `$${value.toLocaleString("es-ES")}`;

  const formattedLastUpdate = useMemo(() => {
    const raw = stats.lastUpdate;
    if (!raw) {
      return "N/A";
    }

    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? "N/A" : parsed.toLocaleString();
  }, [stats.lastUpdate]);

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
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadDashboard(true)}
          />
        }
      >
        <Text
          style={[
            styles.title,
            { color: isDark ? Colors.dark.text : Colors.light.text },
          ]}
        >
          Dashboard
        </Text>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingText}>Loading dashboard...</Text>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, styles.statBlue]}>
                <Ionicons name="layers-outline" size={18} color="#1D4ED8" />
                <Text style={styles.statLabel}>Total Maintenances</Text>
                <Text style={styles.statValue}>{totalMaintenances}</Text>
              </View>
              <View style={[styles.statCard, styles.statAmber]}>
                <Ionicons name="time-outline" size={18} color="#B45309" />
                <Text style={styles.statLabel}>Avg Cost / Maintenance</Text>
                <Text style={styles.statValueSmall}>
                  {formatCurrency(averageCostPerMaintenance)}
                </Text>
              </View>
              <View style={[styles.statCard, styles.statGreen]}>
                <Ionicons name="cash-outline" size={18} color="#166534" />
                <Text style={styles.statLabel}>Total Cost</Text>
                <Text style={styles.statValueSmall}>
                  {formatCurrency(totalCost)}
                </Text>
              </View>
              <View style={[styles.statCard, styles.statRed]}>
                <Ionicons name="time-outline" size={18} color="#991B1B" />
                <Text style={styles.statLabel}>Last Update</Text>
                <Text style={styles.statValueSmall}>{formattedLastUpdate}</Text>
              </View>
            </View>

            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Cost by Category</Text>
              {hasCostData ? (
                <PieChart
                  data={costPieData.map((item) => ({
                    ...item,
                    population: item.cost,
                  }))}
                  width={dashboardWidth}
                  height={220}
                  chartConfig={chartConfig}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="8"
                  absolute
                />
              ) : (
                <Text style={styles.noDataText}>
                  No cost data available yet
                </Text>
              )}
            </View>

            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Cost Totals (Absolute)</Text>
              <BarChart
                data={costBarData}
                width={dashboardWidth}
                height={220}
                fromZero
                showValuesOnTopOfBars
                chartConfig={chartConfig}
                style={styles.chart}
              />
            </View>

            {hasStatusData ? (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Maintenance Status</Text>
                <BarChart
                  data={statusBarData}
                  width={dashboardWidth}
                  height={210}
                  fromZero
                  chartConfig={chartConfig}
                  style={styles.chart}
                />
              </View>
            ) : null}

            {hasEquipmentData ? (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Equipment Snapshot</Text>
                <BarChart
                  data={equipmentBarData}
                  width={dashboardWidth}
                  height={210}
                  fromZero
                  chartConfig={chartConfig}
                  style={styles.chart}
                />
              </View>
            ) : null}

            <View style={styles.quickActionsCard}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
              <View style={styles.quickActionsGrid}>
                <Pressable
                  onPress={() => handleMenuOptionPress("workshop")}
                  style={styles.quickActionBtn}
                >
                  <Ionicons
                    name="construct-outline"
                    size={18}
                    color="#EA580C"
                  />
                  <Text style={styles.quickActionText}>Workshops</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleMenuOptionPress("maintenances")}
                  style={styles.quickActionBtn}
                >
                  <Ionicons name="build-outline" size={18} color="#7C3AED" />
                  <Text style={styles.quickActionText}>Maintenances</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleMenuOptionPress("reports")}
                  style={styles.quickActionBtn}
                >
                  <Ionicons
                    name="bar-chart-outline"
                    size={18}
                    color="#334155"
                  />
                  <Text style={styles.quickActionText}>Reports</Text>
                </Pressable>
                <Pressable
                  onPress={() => void loadDashboard(false)}
                  style={styles.quickActionBtn}
                >
                  <Ionicons name="refresh-outline" size={18} color="#2563EB" />
                  <Text style={styles.quickActionText}>Refresh</Text>
                </Pressable>
              </View>
            </View>
          </>
        )}
      </ScrollView>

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
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 2,
  },
  loadingBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 42,
    gap: 8,
  },
  loadingText: {
    color: "#6B7280",
    fontSize: 13,
    fontWeight: "500",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    width: "48%",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
    backgroundColor: "#fff",
  },
  statBlue: {
    borderColor: "#BFDBFE",
  },
  statAmber: {
    borderColor: "#FDE68A",
  },
  statGreen: {
    borderColor: "#BBF7D0",
  },
  statRed: {
    borderColor: "#FECACA",
  },
  statLabel: {
    color: "#6B7280",
    fontSize: 12,
    fontWeight: "600",
  },
  statValue: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "800",
  },
  statValueSmall: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "700",
  },
  chartCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#fff",
    paddingTop: 12,
    paddingHorizontal: 8,
    paddingBottom: 6,
    alignItems: "center",
  },
  chartTitle: {
    alignSelf: "flex-start",
    marginLeft: 8,
    marginBottom: 6,
    color: "#111827",
    fontWeight: "700",
    fontSize: 14,
  },
  chart: {
    borderRadius: 10,
  },
  noDataText: {
    color: "#6B7280",
    fontSize: 13,
    fontWeight: "500",
    paddingVertical: 14,
  },
  quickActionsCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#fff",
    padding: 12,
    gap: 10,
  },
  sectionTitle: {
    color: "#111827",
    fontWeight: "700",
    fontSize: 14,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickActionBtn: {
    width: "48%",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#F9FAFB",
  },
  quickActionText: {
    color: "#374151",
    fontSize: 12,
    fontWeight: "600",
  },
});
