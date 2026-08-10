import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import { setRuntimeLanguage } from "@/i18n/runtime";
import { LanguageCode, translations } from "@/i18n/translations";

const STORAGE_KEY = "app_language";

type TranslateParams = Record<string, string | number>;

type I18nContextValue = {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => Promise<void>;
  t: (key: string, params?: TranslateParams) => string;
};

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

function resolveDeviceLanguage(): LanguageCode {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
  return locale.startsWith("en") ? "en" : "es";
}

function getPathValue(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, segment) => {
    if (!acc || typeof acc !== "object") {
      return undefined;
    }

    return (acc as Record<string, unknown>)[segment];
  }, source);
}

function interpolate(input: string, params?: TranslateParams): string {
  if (!params) {
    return input;
  }

  return Object.entries(params).reduce((result, [key, value]) => {
    return result.replace(new RegExp(`{{\\s*${key}\\s*}}`, "g"), String(value));
  }, input);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(resolveDeviceLanguage());

  useEffect(() => {
    setRuntimeLanguage(language);
  }, [language]);

  useEffect(() => {
    let mounted = true;

    const loadLanguage = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (mounted && (stored === "es" || stored === "en")) {
          setLanguageState(stored);
          setRuntimeLanguage(stored);
        }
      } catch {
        // Keep device language as fallback.
      }
    };

    void loadLanguage();

    return () => {
      mounted = false;
    };
  }, []);

  const setLanguage = async (next: LanguageCode) => {
    setLanguageState(next);
    setRuntimeLanguage(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
  };

  const t = (key: string, params?: TranslateParams): string => {
    const current = translations[language];
    const fallback = translations.es;

    const found = getPathValue(current, key);
    const fallbackFound = getPathValue(fallback, key);
    const text = typeof found === "string" ? found : typeof fallbackFound === "string" ? fallbackFound : key;

    return interpolate(text, params);
  };

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }

  return context;
}
