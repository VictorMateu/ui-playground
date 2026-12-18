# UI Playground

[English](README.md) · **Español**

Una colección de interfaces hechas con React y TypeScript. Cada página tiene su propio lenguaje visual y una carpeta donde puedes seguir cómo está construida, desde la composición hasta el último detalle de una animación.

![Portada de UI Playground con una escultura azul en 3D detrás del título y controles de rotación](docs/home.png)

## Explora la portada

La primera pieza es [Home](src/pages/home/). Arrastra la escultura para girarla o enfócala con Tab y usa las flechas del teclado. Los botones inferiores recorren tres formas de la misma escena. El botón **Index** abre la lista de páginas, que irá creciendo con el proyecto.

Si quieres entender cómo se dibuja la pieza, empieza por aquí.

| Pregunta | Dónde mirar |
| --- | --- |
| ¿Cómo se construye el volumen? | [vertex.glsl](src/pages/home/shaders/vertex.glsl) traza una curva y genera una superficie alrededor de ella. |
| ¿De dónde salen los reflejos? | [fragment.glsl](src/pages/home/shaders/fragment.glsl) calcula el tono azul y simula paneles de luz sobre la superficie. |
| ¿Cómo responde al arrastre? | [Sculpture.tsx](src/pages/home/components/Sculpture.tsx) conecta el puntero y el teclado con WebGL 2 y gestiona el ciclo de animación. |
| ¿Cómo se coordinan los controles y la escena? | [index.tsx](src/pages/home/index.tsx) mantiene el estado de la portada y lo pasa a sus componentes. |

Con la preferencia de movimiento reducido, la escena arranca en pausa. Si el navegador no admite WebGL 2, puedes recorrer las tres formas como imágenes estáticas.

## Ejecutar en local

Necesitas Git, Node.js y npm. El proyecto se ha probado con Node.js 24. Funciona con Vite y no requiere backend, claves ni variables de entorno.

~~~sh
git clone https://github.com/VictorMateu/ui-playground.git
cd ui-playground
npm ci
npm run dev
~~~

Abre la URL que imprime Vite en la terminal. Los cambios se reflejan al guardar.

| Comando | Función |
| --- | --- |
| `npm run lint` | Revisa el código con Oxlint. |
| `npm run build` | Comprueba los tipos con TypeScript y genera la aplicación en `dist/`. |
| `npm run preview` | Sirve la última compilación para revisarla en local. |

## Una carpeta por interfaz

[App.tsx](src/App.tsx) conecta React Router con el [registro de páginas](src/routes.ts). Cada interfaz se encarga de su propia presentación, interacción y recursos.

~~~text
src/
├── App.tsx
├── main.tsx
├── routes.ts
└── pages/
    └── home/
        ├── index.tsx
        ├── home.module.css
        ├── components/
        │   ├── Header.tsx
        │   ├── PageIndex.tsx
        │   ├── Controls.tsx
        │   ├── Arrow.tsx
        │   └── Sculpture.tsx
        ├── shaders/
        └── assets/
~~~

- Escribe todos los textos de la web en inglés, incluidos los títulos, las etiquetas accesibles y los textos alternativos. Mantén sincronizadas las dos versiones del README.
- Usa el nombre del diseño para la carpeta y la URL. Mantén los componentes, estilos y recursos dentro de esa carpeta, sin importar archivos de otras páginas.
- Reserva `index.tsx` para componer la página y coordinar el estado. Separa las piezas con responsabilidades propias en `components/`.
- Usa CSS Modules para acotar los estilos. Añade carpetas como `hooks/` o `shaders/` cuando la interfaz las necesite.
- Al desmontar la página, libera los recursos gráficos y cancela las animaciones, los temporizadores y las suscripciones.

## Añadir una página

Por ejemplo, para crear una interfaz llamada *Cyberpunk*, crea `src/pages/cyberpunk/index.tsx` y exporta el componente principal por defecto. Añade sus componentes y estilos dentro de `cyberpunk/`.

En [src/routes.ts](src/routes.ts), importa `lazy` de React y añade una entrada al array existente. Conserva el tipo `PageRoute` y las demás entradas.

~~~tsx
import { lazy } from 'react'

// …

export const routes: PageRoute[] = [
  {
    path: '/cyberpunk',
    title: 'Cyberpunk',
    Page: lazy(() => import('./pages/cyberpunk')),
  },
]
~~~

El registro alimenta tanto el índice de la portada como el enrutador. El navegador carga el código de la nueva página al visitarla.

Antes de enviar cambios, abre la ruta desde el índice y directamente por URL. Comprueba el diseño en móvil y escritorio, la navegación con teclado y el movimiento reducido. Ejecuta `npm run lint` y `npm run build`. Si cambias la presentación o el movimiento, incluye una captura o una grabación breve en la pull request.
