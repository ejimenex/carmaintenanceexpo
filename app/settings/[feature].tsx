import { UserPreferencesForm } from "@/components/profile/UserPreferencesForm";
import { getSettingsFeature } from "@/components/settings/settingsCatalog";
import { useI18n } from "@/contexts/I18nContext";
import {
  apiService,
  translatedLogUserActivityModuleService
} from "@/services";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
} from "@/services/appAlert";
import { themeService } from "@/services/themeService";
import {
  DEFAULT_USER_PREFERENCES,
  SelectOption,
  UserPreference,
  userPreferencesService,
} from "@/services/userPreferencesService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

function isFormValid(values: UserPreference) {
  return Boolean(values.languageId && values.countryId && values.currencyId);
}

function hasSpecialCharacter(value: string) {
  return /[^A-Za-z0-9]/.test(value);
}

function validateNewPasswordRules(
  oldPassword: string,
  newPassword: string,
  confirmPassword: string,
) {
  const minLength = newPassword.length >= 8;
  const specialChar = hasSpecialCharacter(newPassword);
  const matches = confirmPassword.length > 0 && newPassword === confirmPassword;
  const differentFromOld = Boolean(oldPassword) && oldPassword !== newPassword;

  return {
    minLength,
    specialChar,
    matches,
    differentFromOld,
    canSubmit:
      Boolean(oldPassword && newPassword && confirmPassword) &&
      minLength &&
      specialChar &&
      matches &&
      differentFromOld,
  };
}

export default function SettingsFeatureScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { feature } = useLocalSearchParams<{ feature?: string }>();
  const featureId = feature ?? "";
  const currentFeature = getSettingsFeature(featureId);
  const isNotificationSettings = featureId === "notification-settings";
  const isChangePassword = featureId === "change-password";
  const isActivityHistory = featureId === "activity-history";
  const isLogout = featureId === "logout";

  const [values, setValues] = useState<UserPreference>(
    DEFAULT_USER_PREFERENCES,
  );
  const [loading, setLoading] = useState(isNotificationSettings);
  const [saving, setSaving] = useState(false);
  const [languageOptions, setLanguageOptions] = useState<SelectOption[]>([]);
  const [countryOptions, setCountryOptions] = useState<SelectOption[]>([]);
  const [currencyOptions, setCurrencyOptions] = useState<SelectOption[]>([]);
  const themeColors = themeService.getAvailableColors();
  const [enabled, setEnabled] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyLoadingMore, setHistoryLoadingMore] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyHasNextPage, setHistoryHasNextPage] = useState(false);
  const [historyItems, setHistoryItems] = useState<
    Array<{ id: string; title: string; subtitle: string; date: string }>
  >([]);

  const passwordRules = validateNewPasswordRules(
    oldPassword,
    newPassword,
    confirmPassword,
  );

  const loadPreferenceDependencies = useCallback(async () => {
    if (!isNotificationSettings) {
      return;
    }

    setLoading(true);
    try {
      const [languages, countries, currencies, profile] = await Promise.all([
        userPreferencesService.getLanguages(),
        userPreferencesService.getCountries(),
        userPreferencesService.getCurrencies(),
        userPreferencesService.getUserPreference(),
      ]);

      setLanguageOptions(languages);
      setCountryOptions(countries);
      setCurrencyOptions(currencies);

      if (profile.success && profile.data) {
        setValues({
          languageId: profile.data.languageId ?? "",
          countryId: profile.data.countryId ?? "",
          currencyId: profile.data.currencyId ?? "",
          themeColor: profile.data.themeColor || "navy",
          pushEnabled: profile.data.pushEnabled ?? false,
          emailEnabled: profile.data.emailEnabled ?? false,
          notifyBeforeDays: profile.data.notifyBeforeDays ?? false,
          notifyBeforeKm: profile.data.notifyBeforeKm ?? false,
        });
      }
    } catch {
      showErrorAlert(t("common.error"), t("settings.notification.loadError"));
    } finally {
      setLoading(false);
    }
  }, [isNotificationSettings]);

  useEffect(() => {
    void loadPreferenceDependencies();
  }, [loadPreferenceDependencies]);

  const loadActivityHistory = useCallback(
    async (page = 1, append = false) => {
      if (!isActivityHistory) {
        return;
      }

      if (append) {
        setHistoryLoadingMore(true);
      } else {
        setHistoryLoading(true);
      }

      try {
        const response = await translatedLogUserActivityModuleService.getPaged(
          page,
          10,
        );

        const pageData = response.data;
        const rows = Array.isArray(pageData?.items) ? pageData.items : [];

        const mappedItems = rows.map((item, index) => ({
          id:
            item.id ||
            `${item.eventName || "event"}-${item.createdAt || "no-date"}-${index}`,
          title: item.eventName || "EVENT",
          subtitle: item.description || item.userId || "Sin descripcion",
          date: item.createdAt
            ? new Date(item.createdAt).toLocaleString()
            : "Sin fecha",
        }));

        setHistoryPage(pageData?.pageNumber || page);
        setHistoryTotalPages(pageData?.totalPages || 1);
        setHistoryHasNextPage(Boolean(pageData?.hasNextPage));
        setHistoryItems((prev) =>
          append ? [...prev, ...mappedItems] : mappedItems,
        );
      } catch {
        showErrorAlert(t("common.error"), t("settings.history.loadError"));
      } finally {
        setHistoryLoading(false);
        setHistoryLoadingMore(false);
      }
    },
    [isActivityHistory],
  );

  useEffect(() => {
    void loadActivityHistory(1, false);
  }, [loadActivityHistory]);

  const handleLoadMoreHistory = async () => {
    if (!historyHasNextPage || historyLoadingMore) {
      return;
    }

    await loadActivityHistory(historyPage + 1, true);
  };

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

  const handleSaveNotificationSettings = async () => {
    if (!isFormValid(values)) {
      showErrorAlert("Validación", "Idioma, país y moneda son obligatorios.");
      return;
    }

    setSaving(true);
    try {
      const response =
        await userPreferencesService.createUserPreference(values);
      if (response.success) {
        showSuccessAlert(t("common.success"), t("settings.notification.saved"));
      } else {
        showErrorAlert(
          t("common.error"),
          response.message || "No se pudo guardar.",
        );
      }
    } catch {
      showErrorAlert(t("common.error"), "No se pudo guardar la configuración.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      showErrorAlert(t("common.error"), t("settings.changePassword.required"));
      return;
    }

    if (!passwordRules.minLength) {
      showErrorAlert(t("common.error"), t("settings.changePassword.minLength"));
      return;
    }

    if (!passwordRules.specialChar) {
      showErrorAlert(
        t("common.error"),
        t("settings.changePassword.specialCharacter"),
      );
      return;
    }

    if (!passwordRules.matches) {
      showErrorAlert(t("common.error"), t("settings.changePassword.mismatch"));
      return;
    }

    if (!passwordRules.differentFromOld) {
      showErrorAlert(
        t("common.error"),
        t("settings.changePassword.mustBeDifferent"),
      );
      return;
    }

    setChangingPassword(true);
    try {
      const response = await apiService.patch("/User/ChangePassword", {
        oldPassword,
        newPassword,
      });

      if (response.success) {
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        showSuccessAlert(
          t("common.success"),
          t("settings.changePassword.changed"),
        );
      } else {
        const hasPasswordPolicyError =
          Array.isArray(response.errors) &&
          response.errors.includes("PasswordPolicy");

        showErrorAlert(
          t("common.error"),
          hasPasswordPolicyError
            ? t("settings.changePassword.passwordPolicy")
            : response.message || t("settings.changePassword.changeError"),
        );
      }
    } catch {
      showErrorAlert(
        t("common.error"),
        t("settings.changePassword.changeError"),
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    const confirmed = await showConfirmAlert(
      t("settings.logout.confirmTitle"),
      t("settings.logout.confirmMessage"),
      { confirmText: "Si", cancelText: "No" },
    );

    if (!confirmed) {
      return;
    }

    try {
      await apiService.logout();
      showSuccessAlert(t("common.success"), t("settings.logout.success"));
      router.replace("/login" as never);
    } catch {
      showErrorAlert(t("common.error"), t("settings.logout.error"));
    }
  };

  if (!currentFeature) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.stateWrap}>
          <Text style={styles.title}>{t("settings.notFoundTitle")}</Text>
          <Text style={styles.subtitle}>{t("settings.notFoundSubtitle")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isNotificationSettings) {
    return (
      <SafeAreaView style={styles.screen}>
        {loading ? (
          <View style={styles.stateWrap}>
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <>
            <UserPreferencesForm
              values={values}
              languageOptions={languageOptions}
              countryOptions={countryOptions}
              currencyOptions={currencyOptions}
              themeColors={themeColors}
              onChange={handleChange}
              onThemeColorSelect={handleThemeColorSelect}
            />

            <View style={styles.footerBar}>
              <Text style={styles.footerHint}>
                {t("settings.notification.saveHint")}
              </Text>
              <Pressable
                style={styles.saveAction}
                accessibilityRole="button"
                accessibilityLabel={saving ? t("common.loading") : t("common.save")}
                onPress={() => void handleSaveNotificationSettings()}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="checkmark-outline" size={20} color="#FFFFFF" />
                )}
              </Pressable>
            </View>
          </>
        )}
      </SafeAreaView>
    );
  }

  if (isChangePassword) {
    const showNewPasswordValidation = newPassword.length > 0;
    const showConfirmValidation = confirmPassword.length > 0;

    return (
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>{currentFeature.title}</Text>
          <Text style={styles.subtitle}>{currentFeature.description}</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t("settings.changePassword.title")}
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {t("settings.changePassword.currentPassword")}
              </Text>
              <TextInput
                style={styles.input}
                value={oldPassword}
                secureTextEntry
                onChangeText={setOldPassword}
                placeholder={t(
                  "settings.changePassword.currentPasswordPlaceholder",
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {t("settings.changePassword.newPassword")}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  showNewPasswordValidation &&
                    !passwordRules.minLength &&
                    styles.inputInvalid,
                ]}
                value={newPassword}
                secureTextEntry
                onChangeText={setNewPassword}
                placeholder={t(
                  "settings.changePassword.newPasswordPlaceholder",
                )}
              />
            </View>

            <View style={styles.validationList}>
              <Text
                style={[
                  styles.validationItem,
                  passwordRules.minLength && styles.validationItemValid,
                ]}
              >
                {passwordRules.minLength ? "✓" : "•"}{" "}
                {t("settings.changePassword.ruleMinLength")}
              </Text>
              <Text
                style={[
                  styles.validationItem,
                  passwordRules.specialChar && styles.validationItemValid,
                ]}
              >
                {passwordRules.specialChar ? "✓" : "•"}{" "}
                {t("settings.changePassword.ruleSpecialCharacter")}
              </Text>
              <Text
                style={[
                  styles.validationItem,
                  passwordRules.differentFromOld && styles.validationItemValid,
                ]}
              >
                {passwordRules.differentFromOld ? "✓" : "•"}{" "}
                {t("settings.changePassword.ruleDifferentFromOld")}
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {t("settings.changePassword.confirmPassword")}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  showConfirmValidation &&
                    !passwordRules.matches &&
                    styles.inputInvalid,
                ]}
                value={confirmPassword}
                secureTextEntry
                onChangeText={setConfirmPassword}
                placeholder={t(
                  "settings.changePassword.confirmPasswordPlaceholder",
                )}
              />
              {showConfirmValidation && !passwordRules.matches ? (
                <Text style={styles.validationErrorText}>
                  {t("settings.changePassword.mismatch")}
                </Text>
              ) : null}
            </View>

            <Pressable
              style={[
                styles.primaryButton,
                (!passwordRules.canSubmit || changingPassword) &&
                  styles.primaryButtonDisabled,
              ]}
              onPress={() => void handleChangePassword()}
              disabled={!passwordRules.canSubmit || changingPassword}
            >
              <Text style={styles.primaryButtonText}>
                {changingPassword
                  ? t("common.loading")
                  : t("settings.changePassword.submit")}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (isActivityHistory) {
    return (
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>{currentFeature.title}</Text>
          <Text style={styles.subtitle}>{currentFeature.description}</Text>

          {historyLoading ? (
            <View style={styles.stateWrap}>
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : historyItems.length > 0 ? (
            <>
              {historyItems.map((item) => (
                <View key={item.id} style={styles.historyCard}>
                  <Text style={styles.historyTitle}>{item.title}</Text>
                  <Text style={styles.historySubtitle}>{item.subtitle}</Text>
                  <Text style={styles.historyDate}>{item.date}</Text>
                </View>
              ))}

              <View style={styles.historyPaginationWrap}>
                <Text style={styles.historyPageText}>
                  {t("common.pageOf", {
                    page: historyPage,
                    total: historyTotalPages,
                  })}
                </Text>

                {historyHasNextPage ? (
                  <Pressable
                    style={styles.loadMoreButton}
                    onPress={() => void handleLoadMoreHistory()}
                    disabled={historyLoadingMore}
                  >
                    <Text style={styles.loadMoreButtonText}>
                      {historyLoadingMore
                        ? t("common.loading")
                        : t("common.loadMore")}
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={styles.endOfListText}>
                    {t("common.noMoreEvents")}
                  </Text>
                )}
              </View>
            </>
          ) : (
            <View style={styles.card}>
              <Text style={styles.note}>{t("settings.history.empty")}</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (isLogout) {
    return (
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>{currentFeature.title}</Text>
          <Text style={styles.subtitle}>{currentFeature.description}</Text>

          <View style={styles.card}>
            <Text style={styles.note}>{t("settings.logout.hint")}</Text>
            <Pressable
              style={styles.dangerButton}
              onPress={() => void handleLogout()}
            >
              <Text style={styles.dangerButtonText}>
                {t("settings.logout.action")}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{currentFeature.title}</Text>
        <Text style={styles.subtitle}>{currentFeature.description}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t("settings.statusTitle")}</Text>
          <View style={styles.row}>
            <Text style={styles.label}>{t("common.enabled")}</Text>
            <Switch
              value={enabled}
              onValueChange={setEnabled}
              trackColor={{ false: "#CBD5E1", true: "#93C5FD" }}
              thumbColor={enabled ? "#2563EB" : "#FFFFFF"}
            />
          </View>
          <Text style={styles.note}>
            {t("settings.genericReady", { feature: currentFeature.title })}
          </Text>
        </View>
      </ScrollView>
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
    gap: 14,
  },
  stateWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: "#334155",
    fontWeight: "600",
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    color: "#64748B",
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },
  inputInvalid: {
    borderColor: "#DC2626",
  },
  validationList: {
    gap: 4,
    marginTop: -2,
    marginBottom: 2,
  },
  validationItem: {
    fontSize: 12,
    color: "#64748B",
  },
  validationItemValid: {
    color: "#15803D",
    fontWeight: "600",
  },
  validationErrorText: {
    fontSize: 12,
    color: "#DC2626",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  dangerButton: {
    backgroundColor: "#DC2626",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 8,
  },
  dangerButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  historyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
    gap: 4,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  historySubtitle: {
    fontSize: 13,
    color: "#475569",
  },
  historyDate: {
    fontSize: 12,
    color: "#94A3B8",
  },
  historyPaginationWrap: {
    alignItems: "center",
    gap: 10,
    paddingTop: 6,
    paddingBottom: 8,
  },
  historyPageText: {
    fontSize: 12,
    color: "#64748B",
  },
  loadMoreButton: {
    backgroundColor: "#2563EB",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  loadMoreButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  endOfListText: {
    fontSize: 12,
    color: "#94A3B8",
  },
  footerBar: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  footerHint: {
    fontSize: 13,
    color: "#64748B",
  },
  saveAction: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563EB",
  },
});
