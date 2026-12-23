# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

```bash
npm install              # instalar dependencias
npx expo start           # servidor de desarrollo (Metro)
npm run android           # abrir en emulador/dispositivo Android
npm run ios               # abrir en simulador iOS
npm run web                # abrir en navegador
npm run lint                # eslint (expo lint, config plana en eslint.config.js)
npm run reset-project        # mueve el código inicial a app-example y deja app/ en blanco (script de scaffolding de Expo, no usar en este proyecto ya desarrollado)
```

npm test ejecuta Jest (`__tests__/`).

### Login
Solo Google (`services/googleAuth.ts`). No funciona en Expo Go ni en web: hace falta un development build. El Web client ID va en `config/auth.ts` y debe coincidir con `GoogleAuth:ClientIds` de la API.

## Stack

Expo SDK 54 (New Architecture activada) + React Native 0.81 + React 19, TypeScript en modo `strict`, Expo Router 6 para routing basado en archivos con rutas tipadas (`experiments.typedRoutes` en `app.json`). Alias de import `@/*` apunta a la raíz del proyecto (`tsconfig.json`).

Es un cliente puro (no hay backend en este repo). Consume una API externa tipo ASP.NET (el puerto de dev por defecto es `https://localhost:44373/api` en `config/environments.ts`, y varios endpoints usan PascalCase como `/Auth/login`, `/Auth/getlogindata`, mezclado con endpoints en minúsculas como `/trade`, `/userpreference`, `/expensetype`).

## Arquitectura

### Routing (`app/`)
El Stack raíz se declara explícitamente en `app/_layout.tsx`: cada grupo de rutas (`index`, `login`, `(tabs)`, `dashboard`, `workshops`, `vehicles`, `maintenances`, `expenses`, `notifications`, `profile`, `settings`, `+not-found`) se registra ahí a mano con sus opciones de header. Al añadir un nuevo grupo de rutas de nivel superior hay que registrarlo también en este Stack, no basta con crear el archivo.

`app/(tabs)/` contiene la navegación por tabs (Menu, Dashboard) anidada dentro del Stack. Cada feature (`vehicles`, `workshops`, `maintenances`, `expenses`, `notifications`, `profile`, `settings`) tiene su propio `_layout.tsx` + pantallas `index`/`add`/`edit`/`detail`.

### Providers globales
`app/_layout.tsx` envuelve toda la app en `AppThemeProvider` (`contexts/AppThemeContext.tsx`, modo `system`/`light`/`dark`, persistido en AsyncStorage bajo `app_theme_mode`) → `I18nProvider` (`contexts/I18nContext.tsx`, idiomas `es`/`en`, persistido en `app_language`, cae al idioma del dispositivo, textos en `i18n/translations.ts` con `t("clave", { param })`). No hay Redux ni librería de estado global: todo el estado compartido pasa por Context.

`AppAlertsHost` + `services/appAlert.ts` exponen `showInfoAlert`/`showSuccessAlert`/`showErrorAlert`/`showConfirmAlert` invocables desde cualquier parte (incluidos los servicios, fuera de componentes) sin necesidad de prop drilling; internamente registran handlers vía `registerAppAlertHost`.

### Capa de servicios / API (`services/`)
- `apiFetch.ts`: clase `ApiService` (singleton `apiService`) que envuelve `fetch`. Los tokens (acceso + refresh) se guardan con `services/sessionStorage.ts` (Keychain/Keystore vía `expo-secure-store`); el token de acceso se renueva solo, con una única renovación compartida entre peticiones simultáneas, aplica timeout con `AbortController` (`ENV.API_TIMEOUT`), y normaliza toda respuesta al formato estándar `ApiResponse<T>` (`{ data, message, success, errors, page, limit, totalCount, totalPages }`, documentado en `services/API_RESPONSE_FORMAT.md`). Todos los mensajes de error/éxito pasan por `i18n/runtime.ts` (`translateAppText`/`translateApiErrors`) antes de llegar a la UI.
- `endpoints.ts`: mapa centralizado `API_ENDPOINTS` + helpers `buildEndpoint`/`buildQueryString`. Ojo: algunos grupos (`MAINTENANCE`, `EQUIPMENT`, `WORK_ORDERS`, `REPORTS`) no coinciden con lo que los servicios reales usan (p. ej. workshops llama a `/trade`, no a `/work-orders`) — verificar el endpoint real en el servicio antes de asumir por el nombre del grupo.
- `genericModuleService.ts`: clase base genérica `GenericModuleService<TGet, TCreate, TUpdate>` (`listPaged`, `list`, `getById`, `create`, `update`, `remove`...) que instancian los servicios por feature (`vehicleService`, `workshopService`, `expenseService`, `maintenanceService`, etc.) contra un path base. Un recurso CRUD nuevo debería extender/instanciar esta clase en vez de escribir `fetch` a mano.
- `types.ts` y `translatedModulesService.ts` concentran los tipos de dominio/DTOs compartidos entre pantallas y servicios.

### Configuración de entorno (`config/`)
`environments.ts` define `ENVIRONMENTS` (`development`/`staging`/`production`/`localNetwork`) y `CURRENT_ENV` se resuelve según `__DEV__` en `getCurrentEnvironment()`. `environment.ts` reexpone esto como `ENV` + helpers (`getApiBaseUrl`, `isDevelopment`, etc.) y **no debe commitearse** (ver `config/README.md`); `environment.example.ts` es la plantilla segura de commitear. Cambiar de entorno implica editar `getCurrentEnvironment()` en `environments.ts`, no una variable de entorno.

### Formularios
`app/files/FormControls.tsx` define un kit de formulario propio sin dependencias externas (`FormInput`, `FormSelect`, `FormCheckbox`, `FormRadioGroup`, `FormDateTimeField`, `FormButton`) más los tokens de diseño (`colors`) que usa toda la app. `app/files/FormTemplateScreen.tsx` es la plantilla base para copiar al crear un formulario nuevo (flujo documentado en `app/files/README-formulario-estandar.md`). Regla clave: no tocar `FormControls.tsx` salvo para cambios de diseño globales, porque afecta a todos los formularios a la vez.

La validación por feature vive en archivos `*Validation.ts` (p. ej. `components/vehicles/vehicleValidation.ts`, `components/workshops/workshopValidation.ts`): funciones planas que devuelven un mapa parcial de errores. No se usa ninguna librería de schema validation (ni zod ni yup).

### Estilos
Sin CSS-in-JS ni Tailwind: objetos `StyleSheet` planos por feature (`components/vehicles/vehicleStyles.ts`, `components/expenses/expensesStyles.ts`, `components/workshops/workshopStyles.ts`, `app/files/FormScreenStyles.ts`) más `constants/Colors.ts` para la paleta compartida (usada en la navegación y la tab bar).

### Carpeta `migration/`
`migration/workshops-react-ionic/` es un scaffold suelto de una migración antigua Angular/Ionic → React/Ionic del feature de talleres. No está conectado al árbol `app/` que corre realmente — tratarlo como referencia/legado, no como código vivo.

## Reglas clave (Codacy MCP)

Definidas en `.github/instructions/codacy.instructions.md`, se aplican siempre, sin que el usuario lo pida:
- Tras cualquier edición de archivo (`edit_file`/`reapply`) exitosa, hay que ejecutar `codacy_cli_analyze` sobre ese archivo inmediatamente y proponer/aplicar fixes si hay issues.
- Tras instalar o modificar dependencias (`npm install`, cambios en `package.json`), hay que ejecutar `codacy_cli_analyze` con `tool: "trivy"` y resolver vulnerabilidades antes de continuar con la tarea original.
- No usar `codacy_cli_analyze` para buscar cambios de código duplicado, métricas de complejidad o cobertura.
- Si el Codacy CLI no está instalado o el MCP no responde, preguntar al usuario antes de instalar o seguir los pasos de troubleshooting del archivo de reglas.
