import { translateApiErrors, translateAppText } from "@/i18n/runtime";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ENV } from "../config/environment";
import { getGoogleIdToken, signOutFromGoogle } from "./googleAuth";
import { sessionStorage, SessionTokens } from "./sessionStorage";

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

export interface LoginDataResponse {
  lastLogin: string | null;
  quantity: number;
  language: string;
  userName: string;
  hasConfiguration: boolean;
  userEmail: string;
  photoUrl: string | null;
}

// API Configuration - now using centralized environment config
const API_BASE_URL = ENV.API_BASE_URL;

const API_TIMEOUT = ENV.API_TIMEOUT;
const USER_KEY = "user";
const LAST_LOGIN_KEY = "lastLogin";
const LOGIN_COUNT_KEY = "loginCount";

class ApiService {
  private baseURL: string;
  private timeout: number;
  private refreshing: Promise<string | null> | null = null;
  private onSessionExpired: (() => void) | null = null;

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

    // 30 seconds early, so it does not expire on the way to the server.
    return payload.exp < Math.floor(Date.now() / 1000) + 30;
  }

  /** Called when the session can no longer be renewed, to send the person to login. */
  setSessionExpiredHandler(handler: (() => void) | null): void {
    this.onSessionExpired = handler;
  }

  /** Returns a usable access token, renewing it if needed. Null means "not signed in". */
  private async getValidToken(): Promise<string | null> {
    const token = await sessionStorage.getAccessToken();
    if (token && !this.isTokenExpired(token)) {
      return token;
    }
    return this.refreshSession();
  }

  /**
   * Each refresh token works only once, so requests that fail at the same time
   * must share a single renewal.
   */
  private refreshSession(): Promise<string | null> {
    this.refreshing ??= this.requestNewTokens().finally(() => {
      this.refreshing = null;
    });
    return this.refreshing;
  }

  private async requestNewTokens(): Promise<string | null> {
    const refreshToken = await sessionStorage.getRefreshToken();
    if (!refreshToken) {
      return null;
    }

    // A network error throws here and keeps the session: being offline is not being signed out.
    const response = await this.send("/Auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (response.status === 401) {
      await this.clearAuthData();
      this.onSessionExpired?.();
      return null;
    }

    const tokens = (await this.readBody(response))?.data as
      | SessionTokens
      | undefined;
    if (!response.ok || !tokens?.token || !tokens.refreshToken) {
      throw { message: "An error occurred", status: response.status };
    }

    await sessionStorage.save(tokens);
    return tokens.token;
  }

  private async send(endpoint: string, options: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);
    try {
      return await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /** Some responses, such as 401, have no body. */
  private async readBody(response: Response): Promise<any> {
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  private async makeRequest<T = any>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    try {
      const isAuthCall = /^\/auth\/(google|refresh|logout)$/i.test(endpoint);
      const token = isAuthCall ? null : await this.getValidToken();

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

      let response = await this.send(endpoint, { ...options, headers });

      // The server rejected the token: renew it once and try again.
      if (response.status === 401 && token) {
        const newToken = await this.refreshSession();
        if (newToken) {
          headers.Authorization = `Bearer ${newToken}`;
          response = await this.send(endpoint, { ...options, headers });
        }
      }

      const responseData = await this.readBody(response);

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

  private async clearAuthData(): Promise<void> {
    try {
      await sessionStorage.clear();
      await AsyncStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error("Error clearing auth data:", error);
    }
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

  /** Returns false if the person closed Google's window. */
  async loginWithGoogle(): Promise<boolean> {
    const idToken = await getGoogleIdToken();
    if (!idToken) {
      return false;
    }

    const response = await this.post<SessionTokens>("/Auth/google", { idToken });
    if (!response.success || !response.data?.token) {
      throw { message: response.message || "GoogleSignInFailed" };
    }

    await sessionStorage.clear();
    await sessionStorage.save(response.data);

    const count = Number((await AsyncStorage.getItem(LOGIN_COUNT_KEY)) ?? "0");
    await AsyncStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString());
    await AsyncStorage.setItem(
      LOGIN_COUNT_KEY,
      String(Number.isFinite(count) ? count + 1 : 1),
    );
    return true;
  }

  async logout(): Promise<void> {
    try {
      const refreshToken = await sessionStorage.getRefreshToken();
      if (refreshToken) {
        await this.post("/Auth/logout", { refreshToken });
      }
    } catch (error) {
      console.warn("Logout error:", error);
    } finally {
      await signOutFromGoogle();
      await this.clearAuthData();
    }
  }

  /** Permanently deletes the account and all its data on the server. */
  async deleteAccount(): Promise<void> {
    const response = await this.delete("/User/me");
    if (!response.success) {
      throw { message: response.message };
    }
    await signOutFromGoogle();
    await this.clearAuthData();
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      return Boolean(await this.getValidToken());
    } catch {
      // Offline or server down: keep the person signed in.
      return Boolean(await sessionStorage.getRefreshToken());
    }
  }

  async getLoginData(): Promise<LoginDataResponse | null> {
    try {
      const response = await this.get<any>("/Auth/getlogindata");
      const raw = response?.data ?? {};

      const quantityParsed = Number(
        raw?.quantity ?? raw?.Quantity ?? raw?.loginCount ?? 0,
      );

      // The headers read the name from here.
      await AsyncStorage.setItem(
        USER_KEY,
        JSON.stringify({ name: raw?.userName, email: raw?.userEmail }),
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
        userEmail: String(raw?.userEmail ?? ""),
        photoUrl: raw?.photoUrl ?? null,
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
