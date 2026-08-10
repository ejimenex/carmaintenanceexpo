import AppFooterComponent from "@/components/AppFooterComponent";
import {
    showConfirmAlert,
    showErrorAlert,
    showSuccessAlert,
} from "@/services/appAlert";
import { WorkShop, workshopService } from "@/services/workshopService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function WorkshopDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const workshopId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [item, setItem] = useState<WorkShop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workshopId) return;
    void load();
  }, [workshopId]);

  async function load() {
    if (!workshopId) return;
    setLoading(true);
    try {
      const response = await workshopService.getByIdWorksShop(workshopId);
      if (response.success && response.data) {
        setItem(response.data);
      } else {
        showErrorAlert("Error", response.message ?? "Workshop not found");
        router.back();
      }
    } catch {
      showErrorAlert("Error", "Could not load workshop detail");
      router.back();
    } finally {
      setLoading(false);
    }
  }

  function onDelete() {
    if (!item) return;
    void (async () => {
      const confirmed = await showConfirmAlert(
        "Delete workshop",
        `Delete ${item.name}?`,
        { confirmText: "Delete", cancelText: "Cancel" },
      );

      if (!confirmed || !item.id) {
        return;
      }

      const response = await workshopService.deleteWorksShop(item.id);
      if (response.success) {
        showSuccessAlert("Success", "Workshop deleted successfully");
        router.replace("/workshops");
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not delete workshop",
        );
      }
    })();
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  if (!item) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text>Workshop not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.nameRow}>
          <Ionicons name="construct-outline" size={24} color="#2563EB" />
          <Text style={styles.name}>{item.name}</Text>
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.label}>Address</Text>
          <Text style={styles.value}>{item.address}</Text>
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.label}>Phone</Text>
          <Text style={styles.value}>{item.phone}</Text>
        </View>

        {!!item.worksShopTypeName && (
          <View style={styles.infoBlock}>
            <Text style={styles.label}>Workshop type</Text>
            <Text style={styles.value}>{item.worksShopTypeName}</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.editBtn}
          onPress={() => router.push(`/workshops/edit/${item.id}`)}
        >
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
        <Pressable style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F8",
    padding: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F6F8",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 14,
    gap: 12,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  infoBlock: {
    gap: 4,
  },
  label: {
    fontSize: 13,
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  value: {
    fontSize: 16,
    color: "#111827",
  },
  actions: {
    marginTop: 12,
    flexDirection: "row",
    gap: 10,
  },
  editBtn: {
    flex: 1,
    backgroundColor: "#2563EB",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  editText: {
    color: "#fff",
    fontWeight: "700",
  },
  deleteBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  deleteText: {
    color: "#B91C1C",
    fontWeight: "700",
  },
});
