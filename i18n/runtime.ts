import { LanguageCode, translations } from "./translations";

type TranslateParams = Record<string, string | number>;

type RuntimeMessage = {
  es: string;
  en: string;
};

const messageCatalog: Record<string, RuntimeMessage> = {
  google_token_not_valid: {
    es: "Google no pudo confirmar tu cuenta. Intenta de nuevo.",
    en: "Google could not confirm your account. Please try again.",
  },
  google_sign_in_failed: {
    es: "No se pudo iniciar sesion con Google. Intenta de nuevo.",
    en: "Could not sign in with Google. Please try again.",
  },
  google_not_configured: {
    es: "El inicio de sesion con Google aun no esta configurado.",
    en: "Google sign-in is not configured yet.",
  },
  google_only_on_mobile: {
    es: "El inicio de sesion con Google solo funciona en la app movil.",
    en: "Google sign-in only works in the mobile app.",
  },
  play_services_not_available: {
    es: "Actualiza Google Play Services para continuar.",
    en: "Update Google Play Services to continue.",
  },
  email_not_confirmed: {
    es: "Confirma tu correo en Google antes de entrar.",
    en: "Verify your email with Google before signing in.",
  },
  user_blocked: {
    es: "Tu cuenta esta bloqueada.",
    en: "Your account is blocked.",
  },
  user_not_exist: {
    es: "Esta cuenta ya no existe.",
    en: "This account no longer exists.",
  },
  email_already_exist: {
    es: "Ya existe una cuenta con ese correo.",
    en: "An account with that email already exists.",
  },
  session_expired: {
    es: "Tu sesion termino. Inicia sesion de nuevo.",
    en: "Your session ended. Please sign in again.",
  },
  user_preference_required: {
    es: "Elige tu idioma, pais y moneda en Configuracion antes de continuar.",
    en: "Choose your language, country and currency in Settings before continuing.",
  },
  resource_not_found: {
    es: "No se encontro el registro.",
    en: "Record not found.",
  },
  operation_completed_successfully: {
    es: "Operacion completada correctamente",
    en: "Operation completed successfully",
  },
  an_error_occurred: {
    es: "Ocurrio un error",
    en: "An error occurred",
  },
  request_timeout: {
    es: "La solicitud excedio el tiempo de espera. Verifica tu conexion.",
    en: "Request timeout. Please check your connection.",
  },
  network_error: {
    es: "Error de red. Verifica tu conexion.",
    en: "Network error. Please check your connection.",
  },
  password_policy: {
    es: "La contrasena debe tener al menos 8 caracteres, una mayuscula, una minuscula, un numero y un caracter especial.",
    en: "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character.",
  },
  please_fix_form_fields: {
    es: "Por favor corrige los campos del formulario",
    en: "Please fix the form fields",
  },
  vehicle_created_successfully: {
    es: "Vehiculo creado correctamente",
    en: "Vehicle created successfully",
  },
  vehicle_updated_successfully: {
    es: "Vehiculo actualizado correctamente",
    en: "Vehicle updated successfully",
  },
  vehicle_deleted_successfully: {
    es: "Vehiculo eliminado correctamente",
    en: "Vehicle deleted successfully",
  },
  workshop_created_successfully: {
    es: "Taller creado correctamente",
    en: "Workshop created successfully",
  },
  workshop_updated_successfully: {
    es: "Taller actualizado correctamente",
    en: "Workshop updated successfully",
  },
  workshop_deleted_successfully: {
    es: "Taller eliminado correctamente",
    en: "Workshop deleted successfully",
  },
  fuel_record_created_successfully: {
    es: "Registro de combustible creado correctamente",
    en: "Fuel record created successfully",
  },
  fuel_record_deleted_successfully: {
    es: "Registro de combustible eliminado correctamente",
    en: "Fuel record deleted successfully",
  },
  notification_marked_as_read: {
    es: "Notificacion marcada como leida",
    en: "Notification marked as read",
  },
  could_not_load_vehicles: {
    es: "No se pudieron cargar los vehiculos",
    en: "Could not load vehicles",
  },
  could_not_create_vehicle: {
    es: "No se pudo crear el vehiculo",
    en: "Could not create vehicle",
  },
  could_not_update_vehicle: {
    es: "No se pudo actualizar el vehiculo",
    en: "Could not update vehicle",
  },
  could_not_delete_vehicle: {
    es: "No se pudo eliminar el vehiculo",
    en: "Could not delete vehicle",
  },
  vehicle_not_found: {
    es: "Vehiculo no encontrado",
    en: "Vehicle not found",
  },
  could_not_load_vehicle: {
    es: "No se pudo cargar el vehiculo",
    en: "Could not load vehicle",
  },
  could_not_load_vehicle_detail: {
    es: "No se pudo cargar el detalle del vehiculo",
    en: "Could not load vehicle detail",
  },
  could_not_load_vehicle_catalogs: {
    es: "No se pudieron cargar los catalogos de vehiculo",
    en: "Could not load vehicle catalogs",
  },
  could_not_load_workshops: {
    es: "No se pudieron cargar los talleres",
    en: "Could not load workshops",
  },
  could_not_create_workshop: {
    es: "No se pudo crear el taller",
    en: "Could not create workshop",
  },
  could_not_update_workshop: {
    es: "No se pudo actualizar el taller",
    en: "Could not update workshop",
  },
  could_not_delete_workshop: {
    es: "No se pudo eliminar el taller",
    en: "Could not delete workshop",
  },
  workshop_not_found: {
    es: "Taller no encontrado",
    en: "Workshop not found",
  },
  could_not_load_workshop: {
    es: "No se pudo cargar el taller",
    en: "Could not load workshop",
  },
  could_not_load_workshop_detail: {
    es: "No se pudo cargar el detalle del taller",
    en: "Could not load workshop detail",
  },
  could_not_load_workshop_types: {
    es: "No se pudieron cargar los tipos de taller",
    en: "Could not load workshop types",
  },
  could_not_load_dashboard: {
    es: "No se pudo cargar el dashboard",
    en: "Could not load dashboard",
  },
  could_not_load_history: {
    es: "No se pudo cargar el historial",
    en: "Could not load history",
  },
  could_not_load_vehicle_dashboard: {
    es: "No se pudo cargar el dashboard del vehiculo",
    en: "Could not load vehicle dashboard",
  },
  could_not_load_fuel_records: {
    es: "No se pudieron cargar los registros de combustible",
    en: "Could not load fuel records",
  },
  could_not_load_trades: {
    es: "No se pudieron cargar los talleres",
    en: "Could not load trades",
  },
  could_not_create_fuel_record: {
    es: "No se pudo crear el registro de combustible",
    en: "Could not create fuel record",
  },
  could_not_delete_fuel_record: {
    es: "No se pudo eliminar el registro de combustible",
    en: "Could not delete fuel record",
  },
  trade_and_total_cost_required: {
    es: "Taller y costo total son obligatorios",
    en: "Trade and total cost are required",
  },
  no_notifications_found: {
    es: "No se encontraron notificaciones",
    en: "No notifications found",
  },
  could_not_load_notifications: {
    es: "No se pudieron cargar las notificaciones",
    en: "No se pudieron cargar las notificaciones",
  },
  could_not_mark_notification_as_read: {
    es: "No se pudo marcar la notificacion como leida",
    en: "Could not mark notification as read",
  },
  delete_vehicle: {
    es: "Eliminar vehiculo",
    en: "Delete vehicle",
  },
  delete_workshop: {
    es: "Eliminar taller",
    en: "Delete workshop",
  },
  delete_fuel_record: {
    es: "Eliminar registro de combustible",
    en: "Delete fuel record",
  },
  delete: {
    es: "Eliminar",
    en: "Delete",
  },
  error_title: {
    es: "Error",
    en: "Error",
  },
  success_title: {
    es: "Exito",
    en: "Success",
  },
  validation_title: {
    es: "Validacion",
    en: "Validation",
  },
  cancel: {
    es: "Cancelar",
    en: "Cancel",
  },
  confirm: {
    es: "Confirmar",
    en: "Confirm",
  },
};

const aliases: Record<string, keyof typeof messageCatalog> = {
  "googletokennotvalid": "google_token_not_valid",
  "googlesigninfailed": "google_sign_in_failed",
  "googlenotconfigured": "google_not_configured",
  "googleonlyonmobile": "google_only_on_mobile",
  "playservicesnotavailable": "play_services_not_available",
  "emailnotconfirmed": "email_not_confirmed",
  "userblocked": "user_blocked",
  "usernotexist": "user_not_exist",
  "emailalreadyexist": "email_already_exist",
  "sessionexpired": "session_expired",
  "userpreferencerequired": "user_preference_required",
  "resource not found": "resource_not_found",
  "operation completed successfully": "operation_completed_successfully",
  "operacion completada correctamente": "operation_completed_successfully",
  "an error occurred": "an_error_occurred",
  "ocurrio un error": "an_error_occurred",
  "request timeout. please check your connection.": "request_timeout",
  "la solicitud excedio el tiempo de espera. verifica tu conexion.": "request_timeout",
  "network error. please check your connection.": "network_error",
  "error de red. verifica tu conexion.": "network_error",
  "la contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial.": "password_policy",
  "la contrasena debe tener al menos 8 caracteres, una mayuscula, una minuscula, un numero y un caracter especial.": "password_policy",
  "password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character.": "password_policy",
  "please fix the form fields": "please_fix_form_fields",
  "por favor corrige los campos del formulario": "please_fix_form_fields",
  "vehicle created successfully": "vehicle_created_successfully",
  "vehiculo creado correctamente": "vehicle_created_successfully",
  "vehicle updated successfully": "vehicle_updated_successfully",
  "vehiculo actualizado correctamente": "vehicle_updated_successfully",
  "vehicle deleted successfully": "vehicle_deleted_successfully",
  "vehiculo eliminado correctamente": "vehicle_deleted_successfully",
  "workshop created successfully": "workshop_created_successfully",
  "taller creado correctamente": "workshop_created_successfully",
  "workshop updated successfully": "workshop_updated_successfully",
  "taller actualizado correctamente": "workshop_updated_successfully",
  "workshop deleted successfully": "workshop_deleted_successfully",
  "taller eliminado correctamente": "workshop_deleted_successfully",
  "fuel record created successfully": "fuel_record_created_successfully",
  "registro de combustible creado correctamente": "fuel_record_created_successfully",
  "fuel record deleted successfully": "fuel_record_deleted_successfully",
  "registro de combustible eliminado correctamente": "fuel_record_deleted_successfully",
  "notification marked as read": "notification_marked_as_read",
  "notificacion marcada como leida": "notification_marked_as_read",
  "could not load vehicles": "could_not_load_vehicles",
  "no se pudieron cargar los vehiculos": "could_not_load_vehicles",
  "could not create vehicle": "could_not_create_vehicle",
  "no se pudo crear el vehiculo": "could_not_create_vehicle",
  "could not update vehicle": "could_not_update_vehicle",
  "no se pudo actualizar el vehiculo": "could_not_update_vehicle",
  "could not delete vehicle": "could_not_delete_vehicle",
  "no se pudo eliminar el vehiculo": "could_not_delete_vehicle",
  "vehicle not found": "vehicle_not_found",
  "vehiculo no encontrado": "vehicle_not_found",
  "could not load vehicle": "could_not_load_vehicle",
  "no se pudo cargar el vehiculo": "could_not_load_vehicle",
  "could not load vehicle detail": "could_not_load_vehicle_detail",
  "no se pudo cargar el detalle del vehiculo": "could_not_load_vehicle_detail",
  "could not load vehicle catalogs": "could_not_load_vehicle_catalogs",
  "no se pudieron cargar los catalogos de vehiculo": "could_not_load_vehicle_catalogs",
  "could not load workshops": "could_not_load_workshops",
  "no se pudieron cargar los talleres": "could_not_load_workshops",
  "could not create workshop": "could_not_create_workshop",
  "no se pudo crear el taller": "could_not_create_workshop",
  "could not update workshop": "could_not_update_workshop",
  "no se pudo actualizar el taller": "could_not_update_workshop",
  "could not delete workshop": "could_not_delete_workshop",
  "no se pudo eliminar el taller": "could_not_delete_workshop",
  "workshop not found": "workshop_not_found",
  "taller no encontrado": "workshop_not_found",
  "could not load workshop": "could_not_load_workshop",
  "no se pudo cargar el taller": "could_not_load_workshop",
  "could not load workshop detail": "could_not_load_workshop_detail",
  "no se pudo cargar el detalle del taller": "could_not_load_workshop_detail",
  "could not load workshop types": "could_not_load_workshop_types",
  "no se pudieron cargar los tipos de taller": "could_not_load_workshop_types",
  "could not load dashboard": "could_not_load_dashboard",
  "no se pudo cargar el dashboard": "could_not_load_dashboard",
  "could not load history": "could_not_load_history",
  "no se pudo cargar el historial": "could_not_load_history",
  "could not load vehicle dashboard": "could_not_load_vehicle_dashboard",
  "no se pudo cargar el dashboard del vehiculo": "could_not_load_vehicle_dashboard",
  "could not load fuel records": "could_not_load_fuel_records",
  "no se pudieron cargar los registros de combustible": "could_not_load_fuel_records",
  "could not load trades": "could_not_load_trades",
  "could not create fuel record": "could_not_create_fuel_record",
  "no se pudo crear el registro de combustible": "could_not_create_fuel_record",
  "could not delete fuel record": "could_not_delete_fuel_record",
  "no se pudo eliminar el registro de combustible": "could_not_delete_fuel_record",
  "trade and total cost are required": "trade_and_total_cost_required",
  "taller y costo total son obligatorios": "trade_and_total_cost_required",
  "no notifications found": "no_notifications_found",
  "no se encontraron notificaciones": "no_notifications_found",
  "no se pudieron cargar las notificaciones": "could_not_load_notifications",
  "could not mark notification as read": "could_not_mark_notification_as_read",
  "no se pudo marcar la notificacion como leida": "could_not_mark_notification_as_read",
  "delete vehicle": "delete_vehicle",
  "eliminar vehiculo": "delete_vehicle",
  "delete workshop": "delete_workshop",
  "eliminar taller": "delete_workshop",
  "delete fuel record": "delete_fuel_record",
  "eliminar registro de combustible": "delete_fuel_record",
  delete: "delete",
  eliminar: "delete",
  error: "error_title",
  exito: "success_title",
  success: "success_title",
  validacion: "validation_title",
  validation: "validation_title",
  cancelar: "cancel",
  cancel: "cancel",
  confirmar: "confirm",
  confirm: "confirm",
};

let currentLanguage: LanguageCode = resolveDeviceLanguage();

function resolveDeviceLanguage(): LanguageCode {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
  return locale.startsWith("en") ? "en" : "es";
}

function getPathValue(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, segment) => {
    if (!acc || typeof acc !== "object") {
      return undefined;
    }

    return (acc as Record<string, unknown>)[segment];
  }, source);
}

function interpolate(input: string, params?: TranslateParams): string {
  if (!params) {
    return input;
  }

  return Object.entries(params).reduce((result, [key, value]) => {
    return result.replace(new RegExp(`{{\\s*${key}\\s*}}`, "g"), String(value));
  }, input);
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function setRuntimeLanguage(language: LanguageCode): void {
  currentLanguage = language;
}

export function getRuntimeLanguage(): LanguageCode {
  return currentLanguage;
}

export function runtimeT(key: string, params?: TranslateParams): string {
  const current = translations[currentLanguage];
  const fallback = translations.es;

  const found = getPathValue(current, key);
  const fallbackFound = getPathValue(fallback, key);
  const text =
    typeof found === "string"
      ? found
      : typeof fallbackFound === "string"
        ? fallbackFound
        : key;

  return interpolate(text, params);
}

export function translateAppText(input?: string | null): string {
  if (!input) {
    return "";
  }

  const normalized = normalizeText(input);
  const alias = aliases[normalized];

  if (!alias) {
    return input;
  }

  return messageCatalog[alias][currentLanguage];
}

export function translateApiErrors(errors?: string[] | null): string[] {
  if (!Array.isArray(errors)) {
    return [];
  }

  return errors.map((item) => translateAppText(item));
}
