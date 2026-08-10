import AppFooterComponent from "@/components/AppFooterComponent";
import { useI18n } from "@/contexts/I18nContext";
import {
    showErrorAlert,
    showInfoAlert,
    showSuccessAlert,
} from "@/services/appAlert";
import {
    AppNotification,
    notificationService,
} from "@/services/notificationService";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from "react-native";

function formatDate(value?: string) {
  if (!value) {
    return "-";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString();
}

function resolveCardColor(value?: string) {
  switch ((value || "").toLowerCase()) {
    case "success":
      return { bg: "#ECFDF5", border: "#86EFAC", text: "#166534" };
    case "warning":
      return { bg: "#FFFBEB", border: "#FDE68A", text: "#92400E" };
    case "danger":
    case "error":
      return { bg: "#FEF2F2", border: "#FCA5A5", text: "#991B1B" };
    default:
      return { bg: "#F8FAFC", border: "#E2E8F0", text: "#334155" };
  }
}

export default function NotificationsScreen() {
  const { t } = useI18n();
  const [list, setList] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => list.filter((item) => !item.isRead).length,
    [list],
  );

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await notificationService.getNotifications();
      if (response.success) {
        setList(response.data);
      } else {
        showErrorAlert(
          "Error",
          response.message || "No se pudieron cargar las notificaciones",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudieron cargar las notificaciones");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load]),
  );

  const handleMarkAsRead = async (item: AppNotification) => {
    if (item.isRead || markingId === item.id) {
      return;
    }

    setMarkingId(item.id);
    try {
      const response = await notificationService.markAsRead(item.id);
      if (response.success && response.data) {
        setList((prev) =>
          prev.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  isRead: true,
                  readDate: new Date().toISOString(),
                }
              : entry,
          ),
        );
        showSuccessAlert("Success", "Notification marked as read");
      } else {
        showErrorAlert(
          "Error",
          response.message || "Could not mark notification as read",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not mark notification as read");
    } finally {
      setMarkingId(null);
    }
  };

  const handleDelete = (item: AppNotification) => {
    showInfoAlert(
      "Delete notification",
      `Pending endpoint for deleting notification ${item.id}`,
    );
  };

  const renderItem = ({ item }: { item: AppNotification }) => {
    const cardColor = resolveCardColor(item.color);
    const iconName = (item.icon ||
      "notifications-outline") as keyof typeof Ionicons.glyphMap;

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: cardColor.bg,
            borderColor: cardColor.border,
          },
          !item.isRead && styles.unreadCard,
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.title}>{item.title || t("notifications.title")}</Text>
            <Text style={[styles.badge, { color: cardColor.text }]}>
              {item.isRead ? t("notifications.read") : t("notifications.unread")}
            </Text>
          </View>
          <Ionicons name={iconName} size={20} color={cardColor.text} />
        </View>

        <Text style={styles.message}>{item.message || "-"}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>{t("notifications.type")}:</Text>
          <Text style={styles.metaValue}>
            {item.notificationTypeName || t("notifications.general")}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>{t("notifications.created")}:</Text>
          <Text style={styles.metaValue}>{formatDate(item.createdDate)}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>{t("notifications.readDate")}:</Text>
          <Text style={styles.metaValue}>{formatDate(item.readDate)}</Text>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash-outline" size={16} color="#B91C1C" />
            <Text style={styles.deleteButtonText}>{t("notifications.delete")}</Text>
          </Pressable>

          <Pressable
            style={[
              styles.actionButton,
              styles.readButton,
              (item.isRead || markingId === item.id) &&
                styles.readButtonDisabled,
            ]}
            onPress={() => void handleMarkAsRead(item)}
            disabled={item.isRead || markingId === item.id}
          >
            {markingId === item.id ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name="checkmark-done-outline"
                  size={16}
                  color="#FFFFFF"
                />
                <Text style={styles.readButtonText}>
                  {item.isRead ? t("notifications.read") : t("notifications.markAsRead")}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.container}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.pageTitle}>{t("notifications.title")}</Text>
            <Text style={styles.pageSubtitle}>
              {t("notifications.totalUnread", {
                total: list.length,
                unread: unreadCount,
              })}
            </Text>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : (
            <Text style={styles.empty}>{t("notifications.noResults")}</Text>
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
          />
        }
      />

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    padding: 16,
    paddingBottom: 96,
  },
  header: {
    marginBottom: 12,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
  },
  pageSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#475569",
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  empty: {
    textAlign: "center",
    color: "#64748B",
    marginTop: 20,
    fontSize: 14,
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  unreadCard: {
    borderWidth: 1.5,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  titleWrap: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  badge: {
    fontSize: 12,
    fontWeight: "700",
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
    color: "#1E293B",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    minWidth: 72,
  },
  metaValue: {
    flex: 1,
    fontSize: 12,
    color: "#334155",
  },
  actionsRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  actionButton: {
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    minWidth: 120,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  deleteButtonText: {
    color: "#B91C1C",
    fontSize: 12,
    fontWeight: "700",
  },
  readButton: {
    backgroundColor: "#2563EB",
  },
  readButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  readButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
