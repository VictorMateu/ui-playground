<div align="center">

[English](README.md) · **Español**

# UI Playground

**Una colección interactiva de interfaces creadas con React y TypeScript.**

[Abrir el sitio](https://ui-playground-delta-six.vercel.app/) · [Explorar el código](src/pages/) · [Ejecutar en local](#ejecutar-en-local)

</div>

[![Atardecer sobre un lago entre montañas. Abrir UI Playground.](docs/home.png)](https://ui-playground-delta-six.vercel.app/)

## De la interacción al código

¿Qué hace que un mando en pantalla parezca físico? ¿Cómo se mueve la luz sobre una superficie? ¿Cómo se mantiene el ritmo de la música mientras el navegador dibuja una animación?

UI Playground explora estas preguntas con interfaces que puedes usar. Cada página tiene su propio lenguaje visual, sus controles y su implementación. Abre **Index** en el [sitio web](https://ui-playground-delta-six.vercel.app/), elige un diseño y pruébalo. Después, busca en [`src/pages/`](src/pages/) la carpeta que lleva el nombre de la ruta.

## Cómo recorrer el código

| Por dónde empezar | Qué encontrarás |
| --- | --- |
| [Registro de páginas](src/routes.ts) | La relación entre cada URL y su diseño, y cuándo se carga cada página. |
| `index.tsx` de cada página | Cómo se combinan los componentes y dónde se gestiona el estado. |
| Componentes y CSS Modules | Cómo se coordinan la composición visual, los materiales, el movimiento y los controles. |
| Hooks y módulos de cada página | Cómo se usan las API del navegador, como Canvas, WebGL y Web Audio, para dibujar, sincronizar y generar sonido. |

El proyecto utiliza **React, TypeScript, Vite y React Router**. Cada diseño conserva sus componentes, estilos, recursos y lógica en su propia carpeta. Las páginas comparten el enrutador y pueden evolucionar de forma independiente.

## Ejecutar en local

Usa Node.js 24 y npm. No necesitas backend, claves de API ni variables de entorno.

~~~sh
git clone https://github.com/VictorMateu/ui-playground.git
cd ui-playground
npm ci
npm run dev
~~~

Abre la URL local que muestra Vite en la terminal. Usa `npm run lint` para revisar el código, `npm run build` para comprobar los tipos y compilar, y `npm run preview` para probar la compilación de producción en local.

## Añadir un diseño

1. Crea `src/pages/<nombre-del-diseño>/index.tsx` y exporta el componente principal por defecto.
2. Mantén la implementación dentro de esa carpeta. Separa los componentes por responsabilidad, limita el alcance de los estilos con CSS Modules y libera los recursos al desmontar la página.
3. Añade la ruta, el título y la importación diferida a [`src/routes.ts`](src/routes.ts). El índice de la portada se alimenta del mismo registro.
4. Escribe en inglés los textos de la interfaz y las etiquetas accesibles. Prueba el acceso directo por URL, el teclado, el movimiento reducido y el diseño en móvil. Incluye una captura o una grabación breve si la pull request contiene cambios visuales.
