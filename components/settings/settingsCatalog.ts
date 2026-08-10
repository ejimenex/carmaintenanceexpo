export type SettingsSectionId =
  | "account"
  | "history"
  | "permissions"
  | "privacy"
  | "sessions";

export type SettingFeatureId =
  | "logout"
  | "update-profile"
  | "change-password"
  | "delete-account"
  | "activity-history"
  | "location-permissions"
  | "notification-settings"
  | "two-factor-auth"
  | "consent-management"
  | "export-data"
  | "privacy-policy"
  | "tracking-settings"
  | "active-devices"
  | "logout-all-devices";

export interface SettingsFeature {
  id: SettingFeatureId;
  title: string;
  description: string;
}

export interface SettingsSection {
  id: SettingsSectionId;
  title: string;
  features: SettingsFeature[];
}

export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: "account",
    title: "Cuenta",
    features: [
      {
        id: "update-profile",
        title: "Actualizar Perfil",
        description: "Edita tu información principal y datos de cuenta.",
      },
      {
        id: "change-password",
        title: "Cambiar Contraseña",
        description: "Actualiza tu contraseña para mantener tu cuenta segura.",
      },
      {
        id: "delete-account",
        title: "Eliminar Cuenta",
        description: "Desactiva o elimina tu cuenta de forma permanente.",
      },
      {
        id: "logout",
        title: "Cerrar Sesión",
        description: "Finaliza la sesión en este dispositivo.",
      },
    ],
  },
  {
    id: "history",
    title: "Historial",
    features: [
      {
        id: "activity-history",
        title: "Historial de Actividad",
        description: "Consulta eventos y cambios recientes en tu cuenta.",
      },
    ],
  },
  {
    id: "permissions",
    title: "Permisos",
    features: [
      {
        id: "location-permissions",
        title: "Permisos de Ubicación",
        description: "Configura el uso de ubicación para funciones del sistema.",
      },
      {
        id: "notification-settings",
        title: "Configuración de Notificaciones",
        description: "Gestiona idioma, región, moneda y avisos de mantenimiento.",
      },
      {
        id: "two-factor-auth",
        title: "Autenticación de Dos Factores",
        description: "Agrega una capa extra de seguridad a tu cuenta.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacidad",
    features: [
      {
        id: "consent-management",
        title: "Gestión de Consentimiento",
        description: "Controla permisos de uso y tratamiento de datos.",
      },
      {
        id: "export-data",
        title: "Exportar Datos",
        description: "Solicita o descarga una copia de tus datos.",
      },
      {
        id: "privacy-policy",
        title: "Política de Privacidad",
        description: "Revisa los términos de privacidad del sistema.",
      },
      {
        id: "tracking-settings",
        title: "Configuración de Rastreo",
        description: "Activa o desactiva seguimiento de actividad en la app.",
      },
    ],
  },
  {
    id: "sessions",
    title: "Sesiones",
    features: [
      {
        id: "active-devices",
        title: "Dispositivos Activos",
        description: "Visualiza dispositivos con sesión iniciada.",
      },
      {
        id: "logout-all-devices",
        title: "Cerrar Sesión en Todos los Dispositivos",
        description: "Finaliza sesiones activas en todos los equipos.",
      },
    ],
  },
];

export const SETTINGS_FEATURES = SETTINGS_SECTIONS.flatMap(
  (section) => section.features,
);

export const getSettingsFeature = (id: string) =>
  SETTINGS_FEATURES.find((feature) => feature.id === id);
