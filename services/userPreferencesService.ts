import { ApiResponse, apiService } from "./apiFetch";
import { API_ENDPOINTS } from "./endpoints";
import { Catalog, translatedCatalogModuleService } from "./translatedModulesService";

/** Payload sent on save (same as Angular FormGroup value) */
export interface UserPreference {
  languageId: string;
  countryId: string;
  currencyId: string;
  themeColor: string;
  pushEnabled: boolean;
  emailEnabled: boolean;
  notifyBeforeDays: boolean;
  notifyBeforeKm: boolean;
}

/** Full profile returned by GET /userpreference */
export interface UserPreferenceResponse extends UserPreference {
  userId?: string;
  currency?: string;
}

export interface SelectOption {
  id: string;
  label: string;
}

export const DEFAULT_USER_PREFERENCES: UserPreference = {
  languageId: "",
  countryId: "",
  currencyId: "",
  themeColor: "navy",
  pushEnabled: false,
  emailEnabled: false,
  notifyBeforeDays: false,
  notifyBeforeKm: false,
};

export type UserPreferences = UserPreference;
export type UserProfileData = UserPreferenceResponse;

class UserPreferencesService {
  private mapCatalogToOptions(catalog: Catalog[]): SelectOption[] {
    return catalog
      .map((item) => {
        const id = item.id || item.code || item.name;
        if (!id) {
          return null;
        }

        return {
          id: String(id),
          label: String(item.translateValue || item.name || item.code || id),
        };
      })
      .filter((item): item is SelectOption => Boolean(item));
  }

  private toPayload(preferences: UserPreference): UserPreference {
    return {
      languageId: preferences.languageId,
      countryId: preferences.countryId,
      currencyId: preferences.currencyId,
      themeColor: preferences.themeColor,
      pushEnabled: preferences.pushEnabled,
      emailEnabled: preferences.emailEnabled,
      notifyBeforeDays: preferences.notifyBeforeDays,
      notifyBeforeKm: preferences.notifyBeforeKm,
    };
  }

  async getUserPreference(): Promise<ApiResponse<UserPreferenceResponse>> {
    return apiService.get<UserPreferenceResponse>(API_ENDPOINTS.USERS.PROFILE);
  }

  async createUserPreference(
    preferences: UserPreference,
  ): Promise<ApiResponse<UserPreferenceResponse>> {
    return apiService.post<UserPreferenceResponse>(
      API_ENDPOINTS.USERS.CREATE_PROFILE,
      this.toPayload(preferences),
    );
  }

  async getLanguages(): Promise<SelectOption[]> {
    const response = await translatedCatalogModuleService.getLanguage();
    if (!response.success || !response.data) {
      return [];
    }
    return this.mapCatalogToOptions(
      Array.isArray(response.data) ? response.data : [],
    );
  }

  async getCountries(): Promise<SelectOption[]> {
    const response = await translatedCatalogModuleService.getCountry();
    if (!response.success || !response.data) {
      return [];
    }
    return this.mapCatalogToOptions(
      Array.isArray(response.data) ? response.data : [],
    );
  }

  async getCurrencies(): Promise<SelectOption[]> {
    const response = await translatedCatalogModuleService.getCurrency();
    if (!response.success || !response.data) {
      return [];
    }
    return this.mapCatalogToOptions(
      Array.isArray(response.data) ? response.data : [],
    );
  }
}

export const userPreferencesService = new UserPreferencesService();
export default userPreferencesService;
