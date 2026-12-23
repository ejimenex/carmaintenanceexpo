// Public values, safe to commit. None of these is a secret.

// Google Cloud Console > Credentials > OAuth 2.0 Client IDs > the "Web application" one.
// It must be the same value as GoogleAuth:ClientIds in the API's appsettings.json.
// (The Android client ID is not written anywhere: Google matches it by package name + SHA-1.)
export const GOOGLE_WEB_CLIENT_ID = "";

// Google Play requires a privacy policy. The links are hidden while these are empty.
export const PRIVACY_POLICY_URL = "";
export const TERMS_URL = "";
