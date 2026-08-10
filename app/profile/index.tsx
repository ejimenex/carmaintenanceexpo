import AppFooterComponent from "@/components/AppFooterComponent";
import { UserPreferencesForm } from "@/components/profile/UserPreferencesForm";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import { themeService } from "@/services/themeService";
import {
  DEFAULT_USER_PREFERENCES,
  SelectOption,
  UserPreference,
  userPreferencesService,
} from "@/services/userPreferencesService";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet, View } from "react-native";

function isFormValid(values: UserPreference) {
  return Boolean(values.languageId && values.countryId && values.currencyId);
}

export default function UserPreferencesScreen() {
  const [values, setValues] = useState<UserPreference>(
    DEFAULT_USER_PREFERENCES,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [languageOptions, setLanguageOptions] = useState<SelectOption[]>([]);
  const [countryOptions, setCountryOptions] = useState<SelectOption[]>([]);
  const [currencyOptions, setCurrencyOptions] = useState<SelectOption[]>([]);
  const themeColors = themeService.getAvailableColors();

  const loadCatalogs = useCallback(async () => {
    try {
      const [languages, countries, currencies] = await Promise.all([
        userPreferencesService.getLanguages(),
        userPreferencesService.getCountries(),
        userPreferencesService.getCurrencies(),
      ]);

      setLanguageOptions(languages);
      setCountryOptions(countries);
      setCurrencyOptions(currencies);
    } catch {
      showErrorAlert("Error", "No se pudieron cargar los catálogos.");
    }
  }, []);

  const loadUserPreferences = useCallback(async () => {
    try {
      const storedThemeId = await themeService.loadStoredTheme();
      const currentTheme = themeService.getCurrentThemeValue();

      setValues((prev) => ({
        ...prev,
        themeColor: currentTheme.id || storedThemeId,
      }));

      const response = await userPreferencesService.getUserPreference();
      if (response.success && response.data) {
        const data = response.data;
        setValues({
          languageId: data.languageId ?? "",
          countryId: data.countryId ?? "",
          currencyId: data.currencyId ?? "",
          themeColor: data.themeColor || "navy",
          pushEnabled: data.pushEnabled ?? false,
          emailEnabled: data.emailEnabled ?? false,
          notifyBeforeDays: data.notifyBeforeDays ?? false,
          notifyBeforeKm: data.notifyBeforeKm ?? false,
        });

        if (data.themeColor) {
          await themeService.setTheme(data.themeColor);
        }
      }
    } catch {
      showErrorAlert("Error", "No se pudieron cargar las preferencias.");
    }
  }, []);

  const loadScreen = useCallback(async () => {
    setLoading(true);
    await Promise.all([loadCatalogs(), loadUserPreferences()]);
    setLoading(false);
  }, [loadCatalogs, loadUserPreferences]);

  useFocusEffect(
    useCallback(() => {
      void loadScreen();
    }, [loadScreen]),
  );

  const handleChange = <K extends keyof UserPreference>(
    field: K,
    value: UserPreference[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleThemeColorSelect = (colorId: string) => {
    setValues((prev) => ({ ...prev, themeColor: colorId }));
    void themeService.setTheme(colorId);
  };

  async function handleSave() {
    if (!isFormValid(values)) {
      showErrorAlert(
        "Validación",
        "Idioma, país y moneda son obligatorios.",
      );
      return;
    }

    setSaving(true);
    try {
      const response = await userPreferencesService.createUserPreference(values);
      if (response.success) {
        showSuccessAlert("Guardado", "Preferencias guardadas correctamente.");
        if (response.data) {
          const data = response.data;
          setValues({
            languageId: data.languageId ?? values.languageId,
            countryId: data.countryId ?? values.countryId,
            currencyId: data.currencyId ?? values.currencyId,
            themeColor: data.themeColor || values.themeColor,
            pushEnabled: data.pushEnabled,
            emailEnabled: data.emailEnabled,
            notifyBeforeDays: data.notifyBeforeDays,
            notifyBeforeKm: data.notifyBeforeKm,
          });
          if (data.themeColor) {
            await themeService.setTheme(data.themeColor);
          }
        }
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "No se pudieron guardar las preferencias.",
        );
      }
    } catch {
      showErrorAlert("Error", "No se pudieron guardar las preferencias.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <UserPreferencesForm
          values={values}
          languageOptions={languageOptions}
          countryOptions={countryOptions}
          currencyOptions={currencyOptions}
          themeColors={themeColors}
          onChange={handleChange}
          onThemeColorSelect={handleThemeColorSelect}
        />
      )}

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText="Guardar"
        saveButtonLoading={saving}
        saveButtonDisabled={!isFormValid(values)}
        backButtonText="Atrás"
        homeButtonText="Inicio"
        onSave={() => void handleSave()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
