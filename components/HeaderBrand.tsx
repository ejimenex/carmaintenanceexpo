import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { notificationService } from "@/services/notificationService";
import { apiService } from "@/services/apiFetch";

function resolveNameFromObject(value: unknown): string | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as {
    name?: string;
    username?: string;
    userName?: string;
    email?: string;
  };

  return candidate.name || candidate.username || candidate.userName || candidate.email || null;
}

export default function HeaderBrand() {
  const router = useRouter();
  const pathname = usePathname();
  const [displayName, setDisplayName] = useState("Usuario");
  const [sessionInfo, setSessionInfo] = useState("Ingresos: 0 | Ultimo acceso: N/A");
  const [unreadCount, setUnreadCount] = useState(0);

  const formatLastLogin = (value: string | null | undefined): string => {
    if (!value) {
      return "N/A";
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return "N/A";
    }

    return parsed.toLocaleString();
  };

  useEffect(() => {
    let mounted = true;

    const loadUser = async () => {
      try {
        const keys = ["user", "currentUser", "current_user", "auth_user"];
        let resolved = "Usuario";

        for (const key of keys) {
          const raw = await AsyncStorage.getItem(key);
          if (!raw) {
            continue;
          }

          const parsed = JSON.parse(raw) as unknown;
          const direct = resolveNameFromObject(parsed);
          const nested =
            parsed && typeof parsed === "object"
              ? resolveNameFromObject((parsed as { user?: unknown }).user)
              : null;

          const value = direct || nested;
          if (value) {
            resolved = value;
            break;
          }
        }

        const loginData = await apiService.getLoginData();
        if (loginData) {
          if (loginData.userName) {
            resolved = loginData.userName;
          }

          const info = `Ingresos: ${loginData.quantity} | Ultimo acceso: ${formatLastLogin(loginData.lastLogin)}`;
          if (mounted) {
            setSessionInfo(info);
          }
        }

        if (mounted) {
          setDisplayName(resolved);
        }
      } catch {
        if (mounted) {
          setDisplayName("Usuario");
          setSessionInfo("Ingresos: 0 | Ultimo acceso: N/A");
        }
      }
    };

    void loadUser();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadUnreadCount = async () => {
      try {
        const response = await notificationService.getUnreadCountByUser();
        if (mounted) {
          setUnreadCount(response.success ? Math.max(0, response.data) : 0);
        }
      } catch {
        if (mounted) {
          setUnreadCount(0);
        }
      }
    };

    void loadUnreadCount();

    const intervalId = setInterval(() => {
      void loadUnreadCount();
    }, 30000);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, [pathname]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <Image source={require("../assets/images/carclinic.png")} style={styles.logo} />
        <Text style={styles.user} numberOfLines={1}>
          {displayName}
        </Text>
        <Text style={styles.userMeta} numberOfLines={1}>
          {sessionInfo}
        </Text>
      </View>

      {unreadCount > 0 ? (
        <Pressable
          style={styles.notificationButton}
          onPress={() => router.push("/notifications" as never)}
        >
          <Ionicons name="notifications-outline" size={20} color="#1D4ED8" />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount > 99 ? "99+" : unreadCount}</Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    minWidth: 220,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  notificationButton: {
    position: "relative",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#DC2626",
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    lineHeight: 12,
  },
  logo: {
    width: 95,
    height: 59,
    borderRadius: 17,
    marginBottom: 2,
  },
  user: {
    color: "#475569",
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 13,
    maxWidth: 220,
  },
  userMeta: {
    color: "#64748B",
    fontSize: 10,
    fontWeight: "500",
    lineHeight: 12,
    maxWidth: 220,
  },
});
