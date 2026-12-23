import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const ACCESS_TOKEN = "carclinic.accessToken";
const REFRESH_TOKEN = "carclinic.refreshToken";
const LEGACY_KEYS = ["authToken", "token", "refreshToken", "currentUser"];

export interface SessionTokens {
  token: string;
  refreshToken: string;
}

// Keychain/Keystore on phones. SecureStore does not exist on web.
const store =
  Platform.OS === "web"
    ? {
        get: (key: string) => AsyncStorage.getItem(key),
        set: (key: string, value: string) => AsyncStorage.setItem(key, value),
        remove: (key: string) => AsyncStorage.removeItem(key),
      }
    : {
        get: (key: string) => SecureStore.getItemAsync(key),
        set: (key: string, value: string) =>
          SecureStore.setItemAsync(key, value),
        remove: (key: string) => SecureStore.deleteItemAsync(key),
      };

export const sessionStorage = {
  getAccessToken: () => store.get(ACCESS_TOKEN),
  getRefreshToken: () => store.get(REFRESH_TOKEN),

  async save(tokens: SessionTokens): Promise<void> {
    await store.set(REFRESH_TOKEN, tokens.refreshToken);
    await store.set(ACCESS_TOKEN, tokens.token);
  },

  async clear(): Promise<void> {
    await store.remove(ACCESS_TOKEN);
    await store.remove(REFRESH_TOKEN);
    // Tokens that older versions left unencrypted in AsyncStorage.
    await AsyncStorage.multiRemove(LEGACY_KEYS);
  },
};
