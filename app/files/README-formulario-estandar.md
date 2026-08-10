# Formulario estándar — guía de uso

Dos archivos:

- `app/files/FormControls.tsx` → componentes reutilizables (Input, Select, Checkbox, Radio, DateTime, Botones) + tokens de diseño (`colors`).
- `app/files/FormTemplateScreen.tsx` → pantalla de ejemplo que usa **todos** los componentes. Cópiala como base para cada formulario nuevo.

## Librería de terceros necesaria

Solo se necesita **una** librería externa, para el selector de fecha/hora nativo:

```bash
npx expo install @react-native-community/datetimepicker
```

> Usa `npx expo install` (no `npm install`) porque el proyecto usa Expo (`expo-router`) — así se instala la versión compatible con tu SDK de Expo automáticamente.

Si en algún momento no usas Expo puro, la alternativa es:

```bash
npm install @react-native-community/datetimepicker
```

**Todo lo demás (Input, Select, Checkbox, Radio, Botones) está construido a mano con `Modal`, `Pressable` y `TextInput` de React Native**, sin dependencias extra — esto mantiene el bundle liviano y el estilo 100% bajo tu control. Si más adelante quieres un select más avanzado (búsqueda, multi-selección, etc.), la alternativa más popular es `react-native-dropdown-picker`, pero no es necesaria para este template.

## Cómo crear un nuevo formulario a partir de la plantilla

1. Copia `app/files/FormTemplateScreen.tsx` y renómbralo (ej. `AddMaintenanceScreen.tsx`).
2. Cambia el tipo `FormValues` por los campos reales de tu formulario.
3. Elimina las secciones (`<Section>`) que no necesites y ajusta las que sí.
4. Conecta `onAdd` / `onSearch` a tu servicio real (reemplaza el `TODO`).
5. No toques `app/files/FormControls.tsx` salvo que quieras ajustar el diseño global (colores, radios, spacing) — así el cambio se refleja en **todos** los formularios a la vez.

## Componentes disponibles

| Componente | Uso |
|---|---|
| `FormInput` | Texto, número, decimal, multilínea. Soporta `prefix`/`suffix` (ej. `$`, `km`). |
| `FormSelect` | Selector con modal tipo bottom-sheet. Soporta `loading` y estado vacío. |
| `FormCheckbox` | Checkbox individual con descripción opcional. |
| `FormRadioGroup` | Grupo de opciones excluyentes, en fila o columna. |
| `FormDateTimeField` | Fecha, hora o fecha+hora. Usa el picker nativo de iOS/Android. |
| `FormButton` | Variantes: `primary`, `secondary`, `outline`, `ghost`, `danger`. Soporta `loading`, `disabled`, `icon`. |

## Sistema de color (tokens)

Definido en `app/files/FormControls.tsx` como `colors`. Si ya tienes un archivo de estilos global para la app (ej. `vehicleStyles.ts`), mueve este objeto ahí y expórtalo, para que un solo lugar controle el color de toda la app.

```ts
accent: "#0E7C6B"       // color principal (verde-teal)
ink: "#10201D"          // texto principal
inkMuted: "#5B6B67"     // texto secundario / labels
inkFaint: "#93A19D"     // placeholders
border: "#E6EBEA"       // bordes
bg: "#F5F7F7"           // fondo de pantalla
card: "#FFFFFF"         // fondo de tarjetas
danger: "#B3261E"       // errores
```
