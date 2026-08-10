import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { apiService } from "@/services/apiFetch";
import {
    showErrorAlert,
    showInfoAlert,
    showSuccessAlert,
} from "@/services/appAlert";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState("");
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showSignUpConfirmPassword, setShowSignUpConfirmPassword] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const colorScheme = useColorScheme();
  const router = useRouter();

  const isEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

  const handleLogin = async () => {
    setAuthError("");

    if (!username || !password) {
      setAuthError("Completa usuario y contraseña.");
      return;
    }

    if (!isEmail(username.trim())) {
      setAuthError("El usuario debe ser un email valido.");
      return;
    }

    if (password.length < 6) {
      setAuthError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setIsLoading(true);

    try {
      const loginPromise = apiService.login({
        username: username.trim(),
        password,
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("timeout")), 30000);
      });

      const response = await Promise.race([loginPromise, timeoutPromise]);

      if (response.success) {
        router.replace("/(tabs)");
      } else {
        setAuthError(
          response.message || "Error al iniciar sesion. Intenta nuevamente.",
        );
      }
    } catch (error: any) {
      if (error?.message?.includes("timeout")) {
        setAuthError(
          "La solicitud ha tardado demasiado. Verifica tu conexion.",
        );
      } else if (error?.status === 401 || error?.status === 403) {
        setAuthError("Email o contraseña incorrectos.");
      } else if (error?.status === 0 || error?.code === "NETWORK_ERROR") {
        setAuthError(
          "No se pudo conectar con el servidor. Verifica tu conexion.",
        );
      } else {
        setAuthError(
          error?.message || "Error al iniciar sesion. Intenta nuevamente.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!username) {
      showErrorAlert("Error", "Please enter your username first");
      return;
    }

    try {
      await apiService.forgotPassword({ username });
      showSuccessAlert(
        "Password Reset",
        "A password reset link has been sent to your registered email address.",
      );
    } catch (error: any) {
      console.error("Forgot password error:", error);
      showErrorAlert(
        "Error",
        error.message ||
          "Failed to send password reset email. Please try again.",
      );
    }
  };

  const resetSignUpForm = () => {
    setSignUpName("");
    setSignUpEmail("");
    setSignUpPassword("");
    setSignUpConfirmPassword("");
  };

  const handleSignUp = async () => {
    setAuthError("");

    if (!signUpName.trim() || !signUpEmail.trim() || !signUpPassword) {
      setAuthError("Completa nombre, email y contraseña.");
      return;
    }

    if (!isEmail(signUpEmail.trim())) {
      setAuthError("El email de registro no es valido.");
      return;
    }

    if (signUpPassword !== signUpConfirmPassword) {
      setAuthError("La contraseña y la confirmación no coinciden.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.post<any>("/user", {
        userEmail: signUpEmail.trim(),
        password: signUpPassword,
        name: signUpName.trim(),
      });

      if (response.success) {
        showSuccessAlert("Cuenta creada", "Usuario creado correctamente.");
        setIsSignUpMode(false);
        resetSignUpForm();
      } else {
        const backendErrors =
          Array.isArray(response.errors) && response.errors.length > 0
            ? response.errors.join("\n")
            : "No se pudo crear el usuario.";
        setAuthError(backendErrors);
      }
    } catch (error: any) {
      const backendErrors = Array.isArray(error?.details?.errors)
        ? error.details.errors.join("\n")
        : undefined;

      setAuthError(
        backendErrors || error?.message || "No se pudo crear el usuario.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const isDark = colorScheme === "dark";

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? Colors.dark.background
            : Colors.light.background,
        },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <LinearGradient
          colors={
            isDark
              ? ["#1a1a2e", "#16213e", "#0f3460"]
              : ["#667eea", "#764ba2", "#f093fb"]
          }
          style={styles.gradient}
        >
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Ionicons name="construct" size={60} color="white" />
              </View>
              <Text style={styles.title}>ClinicCar</Text>
              <Text style={styles.subtitle}>
                {isSignUpMode
                  ? "Crea tu cuenta para comenzar"
                  : "Welcome back! Please sign in to continue"}
              </Text>
            </View>

            {/* Login Form */}
            <View
              style={[
                styles.formContainer,
                {
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(255,255,255,0.9)",
                },
              ]}
            >
              {isSignUpMode ? (
                <>
                  <View style={styles.inputContainer}>
                    <Ionicons
                      name="person-outline"
                      size={20}
                      color={isDark ? "#9BA1A6" : "#687076"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        { color: isDark ? Colors.dark.text : Colors.light.text },
                      ]}
                      placeholder="Full name"
                      placeholderTextColor={isDark ? "#9BA1A6" : "#687076"}
                      value={signUpName}
                      onChangeText={setSignUpName}
                      autoCapitalize="words"
                      autoCorrect={false}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons
                      name="mail-outline"
                      size={20}
                      color={isDark ? "#9BA1A6" : "#687076"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        { color: isDark ? Colors.dark.text : Colors.light.text },
                      ]}
                      placeholder="Email"
                      placeholderTextColor={isDark ? "#9BA1A6" : "#687076"}
                      value={signUpEmail}
                      onChangeText={setSignUpEmail}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color={isDark ? "#9BA1A6" : "#687076"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        { color: isDark ? Colors.dark.text : Colors.light.text },
                      ]}
                      placeholder="Password"
                      placeholderTextColor={isDark ? "#9BA1A6" : "#687076"}
                      value={signUpPassword}
                      onChangeText={setSignUpPassword}
                      secureTextEntry={!showSignUpPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TouchableOpacity
                      onPress={() => setShowSignUpPassword(!showSignUpPassword)}
                      style={styles.eyeIcon}
                    >
                      <Ionicons
                        name={showSignUpPassword ? "eye-outline" : "eye-off-outline"}
                        size={20}
                        color={isDark ? "#9BA1A6" : "#687076"}
                      />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color={isDark ? "#9BA1A6" : "#687076"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        { color: isDark ? Colors.dark.text : Colors.light.text },
                      ]}
                      placeholder="Confirm password"
                      placeholderTextColor={isDark ? "#9BA1A6" : "#687076"}
                      value={signUpConfirmPassword}
                      onChangeText={setSignUpConfirmPassword}
                      secureTextEntry={!showSignUpConfirmPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setShowSignUpConfirmPassword(!showSignUpConfirmPassword)
                      }
                      style={styles.eyeIcon}
                    >
                      <Ionicons
                        name={
                          showSignUpConfirmPassword
                            ? "eye-outline"
                            : "eye-off-outline"
                        }
                        size={20}
                        color={isDark ? "#9BA1A6" : "#687076"}
                      />
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.inputContainer}>
                    <Ionicons
                      name="person-outline"
                      size={20}
                      color={isDark ? "#9BA1A6" : "#687076"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        { color: isDark ? Colors.dark.text : Colors.light.text },
                      ]}
                      placeholder="Username"
                      placeholderTextColor={isDark ? "#9BA1A6" : "#687076"}
                      value={username}
                      onChangeText={setUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color={isDark ? "#9BA1A6" : "#687076"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        { color: isDark ? Colors.dark.text : Colors.light.text },
                      ]}
                      placeholder="Password"
                      placeholderTextColor={isDark ? "#9BA1A6" : "#687076"}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeIcon}
                    >
                      <Ionicons
                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                        size={20}
                        color={isDark ? "#9BA1A6" : "#687076"}
                      />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={handleForgotPassword}
                    style={styles.forgotPassword}
                  >
                    <Text
                      style={[
                        styles.forgotPasswordText,
                        { color: isDark ? "#9BA1A6" : "#687076" },
                      ]}
                    >
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              {!!authError && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{authError}</Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.loginButton, { opacity: isLoading ? 0.7 : 1 }]}
                onPress={() =>
                  void (isSignUpMode ? handleSignUp() : handleLogin())
                }
                disabled={isLoading}
              >
                <LinearGradient
                  colors={["#667eea", "#764ba2"]}
                  style={styles.loginButtonGradient}
                >
                  <Text style={styles.loginButtonText}>
                    {isLoading
                      ? isSignUpMode
                        ? "Creating Account..."
                        : "Signing In..."
                      : isSignUpMode
                        ? "Create account"
                        : "Sign In"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View
                  style={[
                    styles.dividerLine,
                    { backgroundColor: isDark ? "#9BA1A6" : "#687076" },
                  ]}
                />
                <Text
                  style={[
                    styles.dividerText,
                    { color: isDark ? "#9BA1A6" : "#687076" },
                  ]}
                >
                  OR
                </Text>
                <View
                  style={[
                    styles.dividerLine,
                    { backgroundColor: isDark ? "#9BA1A6" : "#687076" },
                  ]}
                />
              </View>

              <TouchableOpacity style={styles.socialButton}>
                <Ionicons name="logo-google" size={20} color="#DB4437" />
                <Text
                  style={[
                    styles.socialButtonText,
                    { color: isDark ? Colors.dark.text : Colors.light.text },
                  ]}
                >
                  Continue with Google
                </Text>
              </TouchableOpacity>

              <View style={styles.signUpContainer}>
                <Text
                  style={[
                    styles.signUpText,
                    { color: isDark ? "#9BA1A6" : "#687076" },
                  ]}
                >
                  {isSignUpMode
                    ? "Do you already have an account? "
                    : "Don't have an account? "}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setAuthError("");
                    setIsSignUpMode((prev) => !prev);
                    if (isSignUpMode) {
                      resetSignUpForm();
                    }
                  }}
                >
                  <Text style={styles.signUpLink}>
                    {isSignUpMode ? "Sign In" : "Sign Up"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    lineHeight: 22,
  },
  formContainer: {
    borderRadius: 20,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: "100%",
  },
  eyeIcon: {
    padding: 4,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: "500",
  },
  errorContainer: {
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "rgba(220,38,38,0.12)",
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "500",
  },
  loginButton: {
    borderRadius: 12,
    marginBottom: 20,
    overflow: "hidden",
  },
  loginButtonGradient: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  loginButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    fontWeight: "500",
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 20,
  },
  socialButtonText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: "500",
  },
  signUpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  signUpText: {
    fontSize: 14,
  },
  signUpLink: {
    fontSize: 14,
    fontWeight: "600",
    color: "#667eea",
  },
});
