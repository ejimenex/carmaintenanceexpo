// The native Google sign-in library does not support web.
export async function getGoogleIdToken(): Promise<string | null> {
  throw { message: "GoogleOnlyOnMobile" };
}

export async function signOutFromGoogle(): Promise<void> {}
