import { translateApiErrors, translateAppText } from "@/i18n/runtime";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ENV } from "../config/environment";

// Types for API responses
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
  errors?: string[];
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    name: string;
    role: string;
    email?: string;
  };
  refreshToken?: string;
}

export interface StoredUserData {
  token: string;
  user?: LoginResponse["user"];
  refreshToken?: string;
}

export interface LoginDataResponse {
  lastLogin: string | null;
  quantity: number;
  language: string;
  userName: string;
  hasConfiguration: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  username: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

// API Configuration - now using centralized environment config
const API_BASE_URL = ENV.API_BASE_URL;

const API_TIMEOUT = ENV.API_TIMEOUT;
const AUTH_TOKEN_KEY = "authToken";
const LEGACY_AUTH_TOKEN_KEY = "token";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "user";
const CURRENT_USER_KEY = "currentUser";
const LAST_LOGIN_KEY = "lastLogin";
const LOGIN_COUNT_KEY = "loginCount";

class ApiService {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.timeout = API_TIMEOUT;
  }

  private decodeJwtPayload(token: string): { exp?: number } | null {
    try {
      const parts = token.split(".");
      if (parts.length < 2) {
        return null;
      }

      const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        "=",
      );

      if (!globalThis.atob) {
        return null;
      }

      const decoded = globalThis.atob(padded);

      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }

  private isTokenExpired(token: string): boolean {
    const payload = this.decodeJwtPayload(token);
    if (!payload?.exp) {
      return false;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  }

  private async ensureTokenHydratedFromCurrentUser(): Promise<void> {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      return;
    }

    const currentUserRaw = await AsyncStorage.getItem(CURRENT_USER_KEY);
    if (!currentUserRaw) {
      return;
    }

    try {
      const currentUser = JSON.parse(currentUserRaw) as StoredUserData;
      if (currentUser?.token) {
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, currentUser.token);
      }
      if (currentUser?.refreshToken) {
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, currentUser.refreshToken);
      }
      if (currentUser?.user) {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(currentUser.user));
      }
    } catch {
      await AsyncStorage.removeItem(CURRENT_USER_KEY);
    }
  }

  private async getAuthToken(): Promise<string | null> {
    // Primary key used by current app version.
    const authToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (authToken) {
      return authToken;
    }

    // Backward compatibility with legacy key names.
    const legacyToken = await AsyncStorage.getItem(LEGACY_AUTH_TOKEN_KEY);
    if (legacyToken) {
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, legacyToken);
      return legacyToken;
    }

    await this.ensureTokenHydratedFromCurrentUser();
    return AsyncStorage.getItem(AUTH_TOKEN_KEY);
  }

  private normalizeLoginPayload(payload: any): StoredUserData | null {
    // Case 1: API returns token string directly in data (legacy Angular backend pattern)
    if (typeof payload === "string" && payload.trim()) {
      return {
        token: payload,
      };
    }

    // Case 2: API returns object with token and optional user/refreshToken
    if (payload && typeof payload === "object") {
      const token =
        typeof payload.token === "string" ? payload.token : undefined;
      const refreshToken =
        typeof payload.refreshToken === "string"
          ? payload.refreshToken
          : undefined;
      const user =
        payload.user && typeof payload.user === "object"
          ? payload.user
          : undefined;

      if (token) {
        return {
          token,
          user,
          refreshToken,
        };
      }
    }

    return null;
  }

  private async persistSession(session: StoredUserData): Promise<void> {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, session.token);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(session));

    const currentCountRaw = await AsyncStorage.getItem(LOGIN_COUNT_KEY);
    const currentCount = Number(currentCountRaw ?? "0");
    const nextCount = Number.isFinite(currentCount) ? currentCount + 1 : 1;

    await AsyncStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString());
    await AsyncStorage.setItem(LOGIN_COUNT_KEY, String(nextCount));

    if (session.refreshToken) {
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
    }

    if (session.user) {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(session.user));
    }
  }

  private async makeRequest<T = any>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    try {
      // Get auth token from any supported storage key.
      const token = await this.getAuthToken();

      const isFormDataBody =
        typeof FormData !== "undefined" && options.body instanceof FormData;

      // Prepare headers
      const headers: Record<string, string> = {
        Accept: "application/json",
        ...(options.headers as Record<string, string>),
      };

      if (!isFormDataBody) {
        headers["Content-Type"] = "application/json";
      }

      // Add auth token if available
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      // Make the request
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Parse response
      const responseData = await response.json();

      if (!response.ok) {
        throw {
          message: translateAppText(
            responseData.message || "An error occurred",
          ),
          status: response.status,
          code: responseData.code,
          details: responseData,
        };
      }

      // Handle the standardized API response format
      return {
        data: responseData.data || responseData,
        message: translateAppText(responseData.message),
        success:
          responseData.success !== undefined ? responseData.success : true,
        errors: translateApiErrors(responseData.errors || []),
        page: responseData.page || 1,
        limit: responseData.limit || 10,
        totalCount: responseData.totalCount || 0,
        totalPages: responseData.totalPages || 1,
      };
    } catch (error: any) {
      if (error.name === "AbortError") {
        throw {
          message: translateAppText(
            "Request timeout. Please check your connection.",
          ),
          code: "TIMEOUT_ERROR",
        };
      }

      if (error.status) {
        // Server error
        throw error;
      } else {
        // Network or other error
        throw {
          message: translateAppText(
            error.message || "Network error. Please check your connection.",
          ),
          code: "NETWORK_ERROR",
        };
      }
    }
  }

  private async clearAuthData() {
    try {
      await AsyncStorage.multiRemove([
        AUTH_TOKEN_KEY,
        REFRESH_TOKEN_KEY,
        USER_KEY,
        CURRENT_USER_KEY,
      ]);
    } catch (error) {
      console.error("Error clearing auth data:", error);
    }
  }

  async handleTokenExpiration(): Promise<void> {
    await this.clearAuthData();
  }

  // Generic HTTP methods
  async get<T = any>(url: string): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, { method: "GET" });
  }

  async post<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T = any>(url: string): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, { method: "DELETE" });
  }

  async postForm<T = any>(
    url: string,
    data: FormData,
    extraHeaders?: Record<string, string>,
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      method: "POST",
      body: data,
      headers: extraHeaders,
    });
  }

  async putForm<T = any>(url: string, data: FormData): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      method: "PUT",
      body: data,
    });
  }

  // Authentication methods
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    try {
      const response = await this.post<LoginResponse>(
        "/Auth/login",
        credentials,
      );

      // Store session regardless of response shape (string token or object token)
      const session = this.normalizeLoginPayload(response.data);
      if (!session?.token) {
        throw {
          message: "Login succeeded but token was not returned by API.",
          code: "AUTH_TOKEN_MISSING",
        };
      }

      await this.persistSession(session);

      console.log(
        "Login successful - token saved and ready for Authorization header",
      );

      return response;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }

  async register(
    userData: RegisterRequest,
  ): Promise<ApiResponse<LoginResponse>> {
    const response = await this.post<LoginResponse>("/auth/register", userData);

    // Store tokens
    if (response.data.token) {
      await AsyncStorage.setItem("authToken", response.data.token);
      if (response.data.refreshToken) {
        await AsyncStorage.setItem("refreshToken", response.data.refreshToken);
      }
      await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
    }

    return response;
  }

  async logout(): Promise<void> {
    try {
      await this.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      await this.clearAuthData();
    }
  }

  async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse> {
    return this.post("/auth/forgot-password", data);
  }

  async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse> {
    return this.post("/auth/reset-password", data);
  }

  async getCurrentUser(): Promise<any> {
    try {
      await this.ensureTokenHydratedFromCurrentUser();
      const userString = await AsyncStorage.getItem(USER_KEY);
      return userString ? JSON.parse(userString) : null;
    } catch (error) {
      console.error("Error getting current user:", error);
      return null;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      await this.ensureTokenHydratedFromCurrentUser();
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);

      if (!token) {
        return false;
      }

      if (this.isTokenExpired(token)) {
        await this.handleTokenExpiration();
        return false;
      }

      return true;
    } catch (error) {
      console.error("Error checking authentication:", error);
      return false;
    }
  }

  async getLoginData(): Promise<LoginDataResponse | null> {
    try {
      const token = await this.getAuthToken();
      if (!token) {
        return null;
      }

      const response = await this.makeRequest<any>("/Auth/getlogindata", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const raw = response?.data ?? {};

      const quantityParsed = Number(
        raw?.quantity ?? raw?.Quantity ?? raw?.loginCount ?? 0,
      );

      return {
        lastLogin: raw?.lastLogin ?? raw?.LastLogin ?? null,
        quantity: Number.isFinite(quantityParsed) ? quantityParsed : 0,
        language: String(raw?.language ?? raw?.Language ?? "es"),
        userName: String(
          raw?.userName ??
            raw?.UserName ??
            raw?.username ??
            raw?.Username ??
            "",
        ),
        hasConfiguration: Boolean(
          raw?.hasConfiguration ?? raw?.HasConfiguration ?? false,
        ),
      };
    } catch {
      return null;
    }
  }

  // Utility methods
  setBaseURL(url: string) {
    this.baseURL = url;
  }

  setTimeout(timeout: number) {
    this.timeout = timeout;
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
