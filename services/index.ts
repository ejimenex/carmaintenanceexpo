// Export all services and types from a single entry point
export { default as ApiService, apiService } from "./apiFetch";
export * from "./apiUtils";
export { API_ENDPOINTS, buildEndpoint, buildQueryString } from "./endpoints";
export { GenericModuleService } from "./genericModuleService";
export {
    default as MaintenanceService,
    maintenanceService
} from "./maintenanceService";
export { default as ThemeService, themeService } from "./themeService";
export {
    TranslatedCatalogModuleService, translatedCatalogModuleService, TranslatedDashboardModuleService, translatedDashboardModuleService, TranslatedLogUserActivityModuleService, translatedLogUserActivityModuleService, TranslatedMaintenanceDetailModuleService, translatedMaintenanceDetailModuleService, TranslatedProcessFuelDetailModuleService, translatedProcessFuelDetailModuleService, TranslatedProcessHeaderModuleService, translatedProcessHeaderModuleService, TranslatedProcessInsuranceDetailModuleService, translatedProcessInsuranceDetailModuleService, TranslatedProcessTaxeDetailModuleService, translatedProcessTaxeDetailModuleService, TranslatedVehicleFuelModuleService, translatedVehicleFuelModuleService, TranslatedVehicleModuleService, translatedVehicleModuleService, TranslatedWorkshopModuleService, translatedWorkshopModuleService
} from "./translatedModulesService";
export {
    default as UserPreferencesService,
    userPreferencesService
} from "./userPreferencesService";

// Export types
export type {
    ApiError,
    ApiResponse,
    ForgotPasswordRequest,
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    ResetPasswordRequest
} from "./apiFetch";

export type {
    AuthTokens,
    DashboardStats,
    Equipment,
    MaintenanceRequest,
    Notification,
    PaginatedResponse,
    PaginationParams,
    User,
    WorkOrder
} from "./types";

export type {
    CreateMaintenanceRequest,
    MaintenanceFilters,
    UpdateMaintenanceRequest
} from "./maintenanceService";

export type {
    CatalogItem,
    WorkShop,
    WorkShopFormData,
    WorkshopListResult,
    WorkshopPageData
} from "./workshopService";

export type { ThemeColor, ThemeColorId } from "./themeService";

export type {
    UserPreference,
    UserPreferenceResponse,
    UserPreferences,
    UserProfileData
} from "./userPreferencesService";

export type {
    Catalog,
    DashboardModel, LabelValueDto, LogUserActivityItem,
    LogUserActivityPagedData, MaintenanceDetail,
    ProcessFuelDetail,
    ProcessHeaderGetRequest,
    ProcessHeaderModel,
    ProcessInsuranceDetail,
    ProcessTaxeDetail,
    VehicleCreateRequest,
    VehicleEditRequest,
    VehicleFuelCreate,
    VehicleFuelListRecord,
    VehicleGetRequest,
    WorkshopCreateRequest,
    WorkshopEditRequest,
    WorkshopGetRequest
} from "./translatedModulesService";

