import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiService } from "@/services/apiFetch";
import { getGoogleIdToken } from "@/services/googleAuth";
import { sessionStorage } from "@/services/sessionStorage";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-secure-store", () => {
  const values = new Map<string, string>();
  return {
    getItemAsync: async (key: string) => values.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      values.set(key, value);
    },
    deleteItemAsync: async (key: string) => {
      values.delete(key);
    },
  };
});
jest.mock("@/services/googleAuth", () => ({
  getGoogleIdToken: jest.fn(),
  signOutFromGoogle: jest.fn(),
}));

const jwt = (secondsLeft: number, id = "x") => {
  const payload = { id, exp: Math.floor(Date.now() / 1000) + secondsLeft };
  return `h.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.s`;
};
const reply = (status: number, body?: unknown) => ({
  status,
  ok: status < 400,
  text: async () => (body === undefined ? "" : JSON.stringify(body)),
});
const fetchMock = jest.fn();
const callsTo = (path: string) =>
  fetchMock.mock.calls.filter(([url]) => String(url).endsWith(path));
const onExpired = jest.fn();

describe("Sesión", () => {
  beforeEach(async () => {
    fetchMock.mockReset();
    onExpired.mockReset();
    global.fetch = fetchMock as never;
    apiService.setSessionExpiredHandler(onExpired);
    await sessionStorage.clear();
  });

  it("cambia el token de Google por los tokens de la API y los guarda", async () => {
    (getGoogleIdToken as jest.Mock).mockResolvedValue("google-token");
    fetchMock.mockResolvedValue(
      reply(200, { success: true, data: { token: jwt(3600), refreshToken: "r1" } }),
    );

    expect(await apiService.loginWithGoogle()).toBe(true);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ idToken: "google-token" });
    expect(await sessionStorage.getRefreshToken()).toBe("r1");
    expect(await AsyncStorage.getItem("authToken")).toBeNull();
  });

  it("no llama a la API si la persona cancela", async () => {
    (getGoogleIdToken as jest.Mock).mockResolvedValue(null);
    expect(await apiService.loginWithGoogle()).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("renueva una sola vez cuando varias peticiones encuentran el token vencido", async () => {
    await sessionStorage.save({ token: jwt(-10), refreshToken: "r1" });
    const renewed = jwt(3600, "new");
    fetchMock.mockImplementation(async (url: string) =>
      url.endsWith("/Auth/refresh")
        ? reply(200, { success: true, data: { token: renewed, refreshToken: "r2" } })
        : reply(200, { success: true, data: [] }),
    );

    await Promise.all([apiService.get("/a"), apiService.get("/b"), apiService.get("/c")]);

    expect(callsTo("/Auth/refresh")).toHaveLength(1);
    expect(callsTo("/a")[0][1].headers.Authorization).toBe(`Bearer ${renewed}`);
    expect(await sessionStorage.getRefreshToken()).toBe("r2");
  });

  it("ante un 401 sin cuerpo renueva y repite la petición", async () => {
    await sessionStorage.save({ token: jwt(3600), refreshToken: "r1" });
    fetchMock
      .mockResolvedValueOnce(reply(401))
      .mockResolvedValueOnce(
        reply(200, { success: true, data: { token: jwt(3600, "n"), refreshToken: "r2" } }),
      )
      .mockResolvedValueOnce(reply(200, { success: true, data: "ok" }));

    expect((await apiService.get("/a")).data).toBe("ok");
  });

  it("cierra la sesión si ya no se puede renovar", async () => {
    await sessionStorage.save({ token: jwt(-10), refreshToken: "r1" });
    fetchMock.mockResolvedValue(reply(401, { success: false, message: "SessionExpired" }));

    expect(await apiService.isAuthenticated()).toBe(false);
    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(await sessionStorage.getRefreshToken()).toBeNull();
  });

  it("sin conexión mantiene la sesión", async () => {
    await sessionStorage.save({ token: jwt(-10), refreshToken: "r1" });
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));

    expect(await apiService.isAuthenticated()).toBe(true);
    expect(onExpired).not.toHaveBeenCalled();
  });

  it("si falla la eliminación de la cuenta no cierra la sesión", async () => {
    await sessionStorage.save({ token: jwt(3600), refreshToken: "r1" });
    fetchMock.mockResolvedValue(reply(500, { success: false, message: "x" }));

    await expect(apiService.deleteAccount()).rejects.toBeDefined();
    expect(await sessionStorage.getRefreshToken()).toBe("r1");
  });
});
