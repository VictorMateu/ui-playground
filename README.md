# UI Playground

**English** · [Español](README.es.md)

A collection of interfaces built with React and TypeScript. Each page has its own visual identity and a self-contained folder where you can trace a design from the layout down to the math behind an animation.

![UI Playground home page with a glossy blue 3D sculpture behind the title and rotation controls below](docs/home.png)

## Explore the home page

Start with [Home](src/pages/home/). Drag the sculpture to rotate it, or press Tab to focus it and use the arrow keys. The two buttons in the lower left cycle through three shapes in the same scene. **Index** opens the list of pages, which will grow as new designs are added.

Here are four places to start reading the code.

| What are you curious about? | Where to look |
| --- | --- |
| How does a curve become a solid shape? | [vertex.glsl](src/pages/home/shaders/vertex.glsl) builds a surface around a parametric curve. |
| Where do the reflections come from? | [fragment.glsl](src/pages/home/shaders/fragment.glsl) shades the surface blue and simulates reflections from studio lights. |
| How does the sculpture respond to dragging? | [Sculpture.tsx](src/pages/home/components/Sculpture.tsx) connects pointer and keyboard input to WebGL 2 and runs the animation loop. |
| How do the controls and the scene stay in sync? | [index.tsx](src/pages/home/index.tsx) owns the page state and passes it to the components. |

The scene starts paused when you prefer reduced motion. If WebGL 2 is unavailable, you can still browse all three shapes as static images.

## Run locally

You'll need Git, Node.js and npm. The project has been tested with Node.js 24. It runs on Vite without a backend, API keys or environment variables.

~~~sh
git clone https://github.com/VictorMateu/ui-playground.git
cd ui-playground
npm ci
npm run dev
~~~

Open the URL Vite prints in your terminal. The page updates as you save changes.

| Command | What it does |
| --- | --- |
| `npm run lint` | Checks the code with Oxlint. |
| `npm run build` | Checks TypeScript types and builds the app into `dist/`. |
| `npm run preview` | Serves the latest production build locally. |

## One folder per interface

[App.tsx](src/App.tsx) connects React Router to the [page registry](src/routes.ts). Each page manages its own layout, interactions and assets.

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

- Write all website copy in English, including page titles, accessible labels and image descriptions. Keep both versions of the README in sync.
- Name the folder and URL after the design. Keep components, styles and assets inside that folder. Avoid imports from other pages.
- Use `index.tsx` to compose the page and coordinate state. Give components with distinct responsibilities their own files in `components/`.
- Scope styles with CSS Modules. Add folders such as `hooks/` or `shaders/` as needed.
- When the page unmounts, release graphics resources, cancel animations, clear timers and remove subscriptions.

## Add a page

For a design called *Cyberpunk*, create `src/pages/cyberpunk/index.tsx` and export the page component as the default export. Keep its components and styles inside `cyberpunk/`.

In [src/routes.ts](src/routes.ts), import `lazy` from React and append an entry to the existing array. Keep the `PageRoute` type and any existing entries.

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

The registry powers both the home page index and the router. The browser loads the new page's code when someone visits it.

Before submitting changes, open the page from the index and directly by URL. Check mobile and desktop layouts, keyboard navigation and reduced motion. Run `npm run lint` and `npm run build`. For visual changes, include a screenshot or a short recording in your pull request.
