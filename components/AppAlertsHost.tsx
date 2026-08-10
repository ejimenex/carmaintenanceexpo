import {
    registerAppAlertHost,
    unregisterAppAlertHost,
} from "@/services/appAlert";
import React, { useEffect, useState } from "react";
import AwesomeAlert from "react-native-awesome-alerts";

type AlertType = "info" | "success" | "error" | "confirm";

type AlertState = {
  type: AlertType;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
};

const DEFAULT_STATE: AlertState = {
  type: "success",
  title: "",
  message: "",
  confirmText: "OK",
  cancelText: "Cancel",
};

export function AppAlertsHost() {
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<AlertState>(DEFAULT_STATE);
  const [confirmResolver, setConfirmResolver] = useState<
    ((value: boolean) => void) | null
  >(null);

  useEffect(() => {
    registerAppAlertHost({
      showInfo: ({ title, message }) => {
        setConfirmResolver(null);
        setState({
          type: "info",
          title,
          message,
          confirmText: "OK",
          cancelText: "Cancel",
        });
        setVisible(true);
      },
      showSuccess: ({ title, message }) => {
        setConfirmResolver(null);
        setState({
          type: "success",
          title,
          message,
          confirmText: "OK",
          cancelText: "Cancel",
        });
        setVisible(true);
      },
      showError: ({ title, message }) => {
        setConfirmResolver(null);
        setState({
          type: "error",
          title,
          message,
          confirmText: "OK",
          cancelText: "Cancel",
        });
        setVisible(true);
      },
      showConfirm: ({ title, message, confirmText, cancelText }, resolve) => {
        setConfirmResolver(() => resolve);
        setState({
          type: "confirm",
          title,
          message,
          confirmText: confirmText ?? "Confirm",
          cancelText: cancelText ?? "Cancel",
        });
        setVisible(true);
      },
    });

    return () => {
      unregisterAppAlertHost();
    };
  }, []);

  function handleCancel() {
    if (state.type === "confirm") {
      confirmResolver?.(false);
    }
    setConfirmResolver(null);
    setVisible(false);
  }

  function handleConfirm() {
    if (state.type === "confirm") {
      confirmResolver?.(true);
    }
    setConfirmResolver(null);
    setVisible(false);
  }

  return (
    <AwesomeAlert
      show={visible}
      title={state.title}
      message={state.message}
      closeOnTouchOutside={false}
      closeOnHardwareBackPress={false}
      showCancelButton={state.type === "confirm"}
      showConfirmButton={true}
      cancelText={state.cancelText}
      confirmText={state.confirmText}
      confirmButtonColor={
        state.type === "success"
          ? "#16A34A"
          : state.type === "error"
            ? "#DC2626"
            : state.type === "info"
              ? "#0EA5E9"
              : "#2563EB"
      }
      cancelButtonColor="#6B7280"
      onCancelPressed={handleCancel}
      onConfirmPressed={handleConfirm}
    />
  );
}
