import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeColorId =
  | "cream"
  | "gold"
  | "gray"
  | "navy"
  | "coral"
  | "black";

export interface ThemeColor {
  id: ThemeColorId;
  label: string;
  color: string;
  primary: string;
}

const THEME_STORAGE_KEY = "appThemeColor";

const AVAILABLE_COLORS: ThemeColor[] = [
  {
    id: "cream",
    label: "Crema",
    color: "#F5F0E8",
    primary: "#78716C",
  },
  {
    id: "gold",
    label: "Dorado",
    color: "#C9A227",
    primary: "#92400E",
  },
  {
    id: "gray",
    label: "Gris",
    color: "#6B7280",
    primary: "#374151",
  },
  {
    id: "navy",
    label: "Marino",
    color: "#1E3A5F",
    primary: "#1E3A5F",
  },
  {
    id: "coral",
    label: "Coral",
    color: "#E8917A",
    primary: "#C2410C",
  },
  {
    id: "black",
    label: "Black",
    color: "#1F2937",
    primary: "#111827",
  },
];

const DEFAULT_THEME_ID: ThemeColorId = "navy";

class ThemeService {
  private currentThemeId: ThemeColorId = DEFAULT_THEME_ID;

  getAvailableColors(): ThemeColor[] {
    return AVAILABLE_COLORS;
  }

  getCurrentThemeValue(): ThemeColor {
    return (
      AVAILABLE_COLORS.find((item) => item.id === this.currentThemeId) ??
      AVAILABLE_COLORS.find((item) => item.id === DEFAULT_THEME_ID)!
    );
  }

  getThemeById(themeId: string): ThemeColor | undefined {
    return AVAILABLE_COLORS.find((item) => item.id === themeId);
  }

  async loadStoredTheme(): Promise<ThemeColorId> {
    try {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (stored && this.getThemeById(stored)) {
        this.currentThemeId = stored as ThemeColorId;
      }
    } catch {
      this.currentThemeId = DEFAULT_THEME_ID;
    }

    return this.currentThemeId;
  }

  async setTheme(themeId: string): Promise<void> {
    const theme = this.getThemeById(themeId);
    if (!theme) {
      return;
    }

    this.currentThemeId = theme.id;
    await AsyncStorage.setItem(THEME_STORAGE_KEY, theme.id);
  }
}

export const themeService = new ThemeService();
export default themeService;
