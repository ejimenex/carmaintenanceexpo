import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

interface MenuOption {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  gradient?: [string, string, ...string[]];
  description?: string;
}

interface VehicleMenuComponentProps {
  onOptionPress?: (optionId: string) => void;
  userName?: string;
}

export default function VehicleMenuComponent({
  onOptionPress,
  userName,
}: VehicleMenuComponentProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const menuOptions: MenuOption[] = [
    {
      id: "vehicles",
      title: "Vehicles",
      icon: "car-sport-outline",
      description: "Manage your fleet",
      onPress: () => onOptionPress?.("vehicles"),
      gradient: ["#4CAF50", "#45a049"],
    },
    {
      id: "settings",
      title: "Settings",
      icon: "settings-outline",
      description: "App configuration",
      onPress: () => onOptionPress?.("settings"),
      gradient: ["#2196F3", "#1976D2"],
    },
    {
      id: "workshop",
      title: "Workshop",
      icon: "construct-outline",
      description: "Service center",
      onPress: () => onOptionPress?.("workshop"),
      gradient: ["#FF9800", "#F57C00"],
    },
    {
      id: "maintenances",
      title: "Maintenances",
      icon: "build-outline",
      description: "Service records",
      onPress: () => onOptionPress?.("maintenances"),
      gradient: ["#9C27B0", "#7B1FA2"],
    },
    {
      id: "expenses",
      title: "Expenses",
      icon: "wallet-outline",
      description: "Track operating costs",
      onPress: () => onOptionPress?.("expenses"),
      gradient: ["#0E7C6B", "#0B6A5B"],
    },
    {
      id: "reports",
      title: "Reports",
      icon: "bar-chart-outline",
      description: "Analytics & insights",
      onPress: () => onOptionPress?.("reports"),
      gradient: ["#607D8B", "#455A64"],
    },
    {
      id: "notifications",
      title: "Notifications",
      icon: "notifications-outline",
      description: "Alerts & reminders",
      onPress: () => onOptionPress?.("notifications"),
      gradient: ["#795548", "#5D4037"],
    },
  ];

  const handleOptionPress = (option: MenuOption) => {
    option.onPress();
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
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            { color: isDark ? Colors.dark.text : Colors.light.text },
          ]}
        >
          Vehicle Maintenance
        </Text>
        <Text
          style={[styles.subtitle, { color: isDark ? "#9BA1A6" : "#687076" }]}
        >
          {userName
            ? `Bienvenido, ${userName}`
            : "Manage your fleet efficiently"}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.menuGrid}>
          {menuOptions.map((option, index) => (
            <TouchableOpacity
              key={option.id}
              style={styles.menuItem}
              onPress={() => handleOptionPress(option)}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={option.gradient || ["#667eea", "#764ba2"]}
                style={styles.menuItemGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.iconContainer}>
                  <Ionicons name={option.icon} size={28} color="white" />
                </View>
                <Text style={styles.menuItemText}>{option.title}</Text>
                {option.description && (
                  <Text style={styles.menuItemDescription}>
                    {option.description}
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  menuItem: {
    width: (width - 60) / 2, // 2 columns with proper spacing
    marginBottom: 20,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  menuItemGradient: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 140,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  menuItemText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 4,
  },
  menuItemDescription: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 14,
  },
});
