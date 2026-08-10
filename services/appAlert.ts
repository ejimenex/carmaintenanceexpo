import { Alert, Platform } from "react-native";

import { translateAppText } from "@/i18n/runtime";

type AlertPayload = {
  title: string;
  message: string;
};

type ConfirmPayload = AlertPayload & {
  confirmText?: string;
  cancelText?: string;
};

type AppAlertHostHandlers = {
  showInfo: (payload: AlertPayload) => void;
  showSuccess: (payload: AlertPayload) => void;
  showError: (payload: AlertPayload) => void;
  showConfirm: (
    payload: ConfirmPayload,
    resolve: (value: boolean) => void,
  ) => void;
};

let appAlertHostHandlers: AppAlertHostHandlers | null = null;

export function registerAppAlertHost(handlers: AppAlertHostHandlers): void {
  appAlertHostHandlers = handlers;
}

export function unregisterAppAlertHost(): void {
  appAlertHostHandlers = null;
}

export function showAppAlert(title: string, message: string): void {
  showInfoAlert(title, message);
}

export function showInfoAlert(title: string, message: string): void {
  const translatedTitle = translateAppText(title);
  const translatedMessage = translateAppText(message);

  if (appAlertHostHandlers) {
    appAlertHostHandlers.showInfo({
      title: translatedTitle,
      message: translatedMessage,
    });
    return;
  }

  if (Platform.OS === "web" && typeof globalThis.alert === "function") {
    globalThis.alert(`${translatedTitle}\n\n${translatedMessage}`);
    return;
  }

  Alert.alert(translatedTitle, translatedMessage);
}

export function showSuccessAlert(title: string, message: string): void {
  const translatedTitle = translateAppText(title);
  const translatedMessage = translateAppText(message);

  if (appAlertHostHandlers) {
    appAlertHostHandlers.showSuccess({
      title: translatedTitle,
      message: translatedMessage,
    });
    return;
  }

  if (Platform.OS === "web" && typeof globalThis.alert === "function") {
    globalThis.alert(`${translatedTitle}\n\n${translatedMessage}`);
    return;
  }

  Alert.alert(translatedTitle, translatedMessage);
}

export function showErrorAlert(title: string, message: string): void {
  const translatedTitle = translateAppText(title);
  const translatedMessage = translateAppText(message);

  if (appAlertHostHandlers) {
    appAlertHostHandlers.showError({
      title: translatedTitle,
      message: translatedMessage,
    });
    return;
  }

  if (Platform.OS === "web" && typeof globalThis.alert === "function") {
    globalThis.alert(`${translatedTitle}\n\n${translatedMessage}`);
    return;
  }

  Alert.alert(translatedTitle, translatedMessage);
}

export async function showConfirmAlert(
  title: string,
  message: string,
  options?: {
    confirmText?: string;
    cancelText?: string;
  },
): Promise<boolean> {
  const translatedTitle = translateAppText(title);
  const translatedMessage = translateAppText(message);
  const translatedCancel = translateAppText(options?.cancelText ?? "Cancel");
  const translatedConfirm = translateAppText(options?.confirmText ?? "Confirm");

  if (appAlertHostHandlers) {
    return new Promise((resolve) => {
      appAlertHostHandlers?.showConfirm(
        {
          title: translatedTitle,
          message: translatedMessage,
          confirmText: translatedConfirm,
          cancelText: translatedCancel,
        },
        resolve,
      );
    });
  }

  if (Platform.OS === "web" && typeof globalThis.confirm === "function") {
    return globalThis.confirm(`${translatedTitle}\n\n${translatedMessage}`);
  }

  return new Promise((resolve) => {
    Alert.alert(translatedTitle, translatedMessage, [
      { text: translatedCancel, onPress: () => resolve(false) },
      { text: translatedConfirm, onPress: () => resolve(true) },
    ]);
  });
}
