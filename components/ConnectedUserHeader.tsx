import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

type StoredCurrentUser = {
  token?: string;
  user?: {
    name?: string;
    username?: string;
    userName?: string;
  };
};

export default function ConnectedUserHeader() {
  const [displayName, setDisplayName] = useState("Usuario");

  useEffect(() => {
    let mounted = true;

    const loadUser = async () => {
      try {
        const userRaw = await AsyncStorage.getItem("user");
        const currentUserRaw = await AsyncStorage.getItem("currentUser");

        let resolved = "Usuario";

        if (userRaw) {
          const user = JSON.parse(userRaw);
          resolved = user?.name || user?.username || user?.userName || resolved;
        }

        if (resolved === "Usuario" && currentUserRaw) {
          const currentUser = JSON.parse(currentUserRaw) as StoredCurrentUser;
          const fallbackName =
            currentUser?.user?.name ||
            currentUser?.user?.username ||
            currentUser?.user?.userName;

          if (fallbackName) {
            resolved = fallbackName;
          }
        }

        if (mounted) {
          setDisplayName(resolved);
        }
      } catch {
        if (mounted) {
          setDisplayName("Usuario");
        }
      }
    };

    void loadUser();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <Ionicons name="person-circle-outline" size={20} color="#334155" />
      <Text style={styles.name} numberOfLines={1}>
        {displayName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: 170,
    backgroundColor: "#F1F5F9",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  name: {
    color: "#0F172A",
    fontSize: 12,
    fontWeight: "700",
  },
});
