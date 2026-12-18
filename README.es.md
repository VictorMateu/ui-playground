# UI Playground

[English](README.md) · **Español**

Una colección de interfaces hechas con React y TypeScript. Cada página tiene su propio lenguaje visual y una carpeta donde puedes seguir cómo está construida, desde la composición hasta el último detalle de una animación.

![Atardecer sobre un lago entre montañas en UI Playground](docs/home.png)

## Explora la portada

En [Home](src/pages/home/), usa las flechas para alternar entre Afterglow, Moonrise y First Light. **Index** abre el listado de interfaces y **Sound** controla el sonido ambiental. Algunos navegadores requieren una interacción antes de reproducirlo.

- [landscape.ts](src/pages/home/landscape.ts) dibuja las montañas, el cielo y los reflejos con Canvas 2D.
- [Landscape.tsx](src/pages/home/components/Landscape.tsx) prepara las capas de cada escena y coordina el recorrido del sol. Con movimiento reducido, el cambio es inmediato.
- [Sound.tsx](src/pages/home/components/Sound.tsx) genera el ambiente con osciladores de Web Audio.

La [portada 3D original](src/archive/sculpture/) se conserva como referencia fuera del enrutador.

## Forma · Estudio de escultura 3D

[Abre Forma](https://ui-playground-delta-six.vercel.app/forma) en un navegador con WebGL 2. Elige Trefoil, Ripple o Infinity. Arrastra la pieza para girarla o enfócala con Tab y usa las flechas del teclado. Prueba los cinco materiales, ajusta el relieve y el grosor o activa **Auto spin**.

![Forma con un nudo naranja de superficie acanalada y controles de material, relieve y grosor](docs/forma.png)

**Export** ofrece una imagen PNG con fondo transparente y un modelo STL con la orientación actual. El STL solo contiene geometría. Al importarlo en milímetros, su dimensión mayor mide 100 mm. Revisa la orientación y los soportes en tu laminador antes de imprimir.

- [mesh.ts](src/pages/forma/mesh.ts) usa *transform feedback* de WebGL 2 para guardar la geometría en la GPU. Al girar la pieza o cambiar de material, reutiliza los mismos vértices.
- [Viewer.tsx](src/pages/forma/components/Viewer.tsx) controla la rotación y la inercia sin renderizar el componente de React en cada fotograma.
- [stl.worker.ts](src/pages/forma/stl.worker.ts) genera el archivo STL binario en un hilo independiente.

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
├── archive/sculpture/
└── pages/
    ├── forma/
    │   ├── components/
    │   ├── shaders/
    │   ├── forma.module.css
    │   ├── index.tsx
    │   ├── mesh.ts
    │   ├── model.ts
    │   └── stl.worker.ts
    └── home/
        ├── index.tsx
        ├── home.module.css
        ├── components/
        │   ├── Header.tsx
        │   ├── PageIndex.tsx
        │   ├── Sound.tsx
        │   ├── Arrow.tsx
        │   └── Landscape.tsx
        └── landscape.ts
~~~

- Escribe todos los textos de la web en inglés, incluidos los títulos, las etiquetas accesibles y los textos alternativos. Mantén sincronizadas las dos versiones del README.
- Usa el nombre del diseño para la carpeta y la URL. Mantén los componentes, estilos y recursos dentro de esa carpeta, sin importar archivos de otras páginas.
- Reserva `index.tsx` para componer la página y coordinar el estado. Separa las piezas con responsabilidades propias en `components/`.
- Usa CSS Modules para acotar los estilos. Añade carpetas como `hooks/` o `shaders/` cuando la interfaz las necesite.
- Al desmontar la página, libera los recursos gráficos y cancela las animaciones, los temporizadores y las suscripciones.

## Añadir una página

Por ejemplo, para crear una interfaz llamada *Cyberpunk*, crea `src/pages/cyberpunk/index.tsx` y exporta el componente principal por defecto. Añade sus componentes y estilos dentro de `cyberpunk/`.

En [src/routes.ts](src/routes.ts), añade una entrada al array existente. Conserva el tipo `PageRoute` y las demás entradas.

~~~tsx
export const routes: PageRoute[] = [
  { path: '/forma', title: 'Forma', Page: lazy(() => import('./pages/forma')) },
  {
    path: '/cyberpunk',
    title: 'Cyberpunk',
    Page: lazy(() => import('./pages/cyberpunk')),
  },
]
~~~

El registro alimenta tanto el índice de la portada como el enrutador. El navegador carga el código de la nueva página al visitarla.

Antes de enviar cambios, abre la ruta desde el índice y directamente por URL. Comprueba el diseño en móvil y escritorio, la navegación con teclado y el movimiento reducido. Ejecuta `npm run lint` y `npm run build`. Si cambias la presentación o el movimiento, incluye una captura o una grabación breve en la pull request.
