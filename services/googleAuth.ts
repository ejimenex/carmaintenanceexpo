import {
  GoogleOneTapSignIn,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from "react-native-nitro-google-signin";

import { GOOGLE_WEB_CLIENT_ID } from "@/config/auth";

/**
 * Opens Google's account picker. Returns the ID token, or null if the person cancelled.
 * Needs a development or store build: it does not work in Expo Go.
 */
export async function getGoogleIdToken(): Promise<string | null> {
  if (!GOOGLE_WEB_CLIENT_ID) {
    throw { message: "GoogleNotConfigured" };
  }

  try {
    GoogleOneTapSignIn.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    await GoogleOneTapSignIn.checkPlayServices();
    const response = await GoogleOneTapSignIn.presentExplicitSignIn();

    if (!isSuccessResponse(response)) {
      return null;
    }
    if (!response.data.idToken) {
      throw { message: "GoogleSignInFailed" };
    }
    return response.data.idToken;
  } catch (error) {
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        return null;
      }
      // DEVELOPER_ERROR = wrong SHA-1, package name or client ID in Google Cloud.
      console.warn("Google sign-in failed:", error.code, error.message);
      throw {
        message:
          error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE
            ? "PlayServicesNotAvailable"
            : "GoogleSignInFailed",
      };
    }
    throw error;
  }
}

/** Lets the person choose another account next time. Never blocks closing the session. */
export async function signOutFromGoogle(): Promise<void> {
  try {
    await GoogleOneTapSignIn.signOut();
  } catch (error) {
    console.warn("Google sign-out failed:", error);
  }
}
