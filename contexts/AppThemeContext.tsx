import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { useColorScheme as useRNColorScheme } from "react-native";

type ThemeMode = "system" | "light" | "dark";
type ResolvedColorScheme = "light" | "dark";

type AppThemeContextValue = {
  mode: ThemeMode;
  resolvedColorScheme: ResolvedColorScheme;
  isDarkMode: boolean;
  setMode: (mode: ThemeMode) => Promise<void>;
  toggleDarkMode: () => Promise<void>;
};

const STORAGE_KEY = "app_theme_mode";

const AppThemeContext = createContext<AppThemeContextValue | undefined>(
  undefined,
);

function normalizeMode(raw: string | null): ThemeMode {
  if (raw === "dark" || raw === "light" || raw === "system") {
    return raw;
  }
  return "system";
}

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const deviceScheme = useRNColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");

  useEffect(() => {
    let mounted = true;

    const loadMode = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (mounted) {
          setModeState(normalizeMode(stored));
        }
      } catch {
        if (mounted) {
          setModeState("system");
        }
      }
    };

    void loadMode();

    return () => {
      mounted = false;
    };
  }, []);

  const resolvedColorScheme: ResolvedColorScheme =
    mode === "system" ? (deviceScheme === "dark" ? "dark" : "light") : mode;

  const setMode = async (next: ThemeMode) => {
    setModeState(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
  };

  const toggleDarkMode = async () => {
    const nextMode: ThemeMode =
      resolvedColorScheme === "dark" ? "light" : "dark";
    await setMode(nextMode);
  };

  const value = useMemo(
    () => ({
      mode,
      resolvedColorScheme,
      isDarkMode: resolvedColorScheme === "dark",
      setMode,
      toggleDarkMode,
    }),
    [mode, resolvedColorScheme],
  );

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const deviceScheme = useRNColorScheme();
  const context = useContext(AppThemeContext);
  if (!context) {
    const resolvedColorScheme: ResolvedColorScheme =
      deviceScheme === "dark" ? "dark" : "light";

    return {
      mode: "system" as ThemeMode,
      resolvedColorScheme,
      isDarkMode: resolvedColorScheme === "dark",
      setMode: async () => {},
      toggleDarkMode: async () => {},
    };
  }

  return context;
}
