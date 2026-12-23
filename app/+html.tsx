import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

// Documento HTML raíz (solo web). Fija el viewport para que nunca haga scroll
// la página completa: solo hacen scroll las listas/ScrollView internas, y así
// el header y el footer de cada pantalla quedan estáticos (también en móvil,
// donde la barra de direcciones cambia el alto visible).
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: fixedViewportStyle }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const fixedViewportStyle = `
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;
}
body {
  position: fixed;
  inset: 0;
  height: 100dvh;
  width: 100%;
}
#root {
  display: flex;
  flex: 1;
  height: 100%;
  overflow: hidden;
}
`;
