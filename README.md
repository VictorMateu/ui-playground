# UI Playground

**English** · [Español](README.es.md)

A collection of interfaces built with React and TypeScript. Each page has its own visual identity and a self-contained folder where you can trace a design from the layout down to the math behind an animation.

![Sunset over a mountain lake on the UI Playground home page](docs/home.png)

## Explore the home page

On [Home](src/pages/home/), use the arrows to switch between Afterglow, Moonrise and First Light. **Index** opens the page list and **Sound** toggles the ambient audio. Some browsers require an interaction before playback starts.

- [landscape.ts](src/pages/home/landscape.ts) draws the mountains, sky and reflections with Canvas 2D.
- [Landscape.tsx](src/pages/home/components/Landscape.tsx) prepares the scene layers and animates the sun's path. With reduced motion enabled, scenes change instantly.
- [Sound.tsx](src/pages/home/components/Sound.tsx) generates the ambience with Web Audio oscillators.

The [original 3D home page](src/archive/sculpture/) is archived for reference outside the router.

## Forma · 3D sculpture studio

[Open Forma](https://ui-playground-delta-six.vercel.app/forma) in a browser with WebGL 2. Choose Trefoil, Ripple or Infinity. Drag to rotate the sculpture, or focus it with Tab and use the arrow keys. Try five materials, adjust rib depth and thickness, or turn on **Auto spin**.

![Forma showing a ribbed orange trefoil with material, rib depth and thickness controls](docs/forma.png)

**Export** offers a transparent PNG and an STL model in the current orientation. The STL contains geometry only. Import it in millimetres for a longest dimension of 100 mm. Check orientation and supports in your slicer before printing.

- [mesh.ts](src/pages/forma/mesh.ts) uses WebGL 2 transform feedback to cache geometry on the GPU. Rotating the sculpture or switching materials reuses the same vertices.
- [Viewer.tsx](src/pages/forma/components/Viewer.tsx) handles rotation and inertia without re-rendering the React component on every frame.
- [stl.worker.ts](src/pages/forma/stl.worker.ts) encodes the binary STL on a separate thread.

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

- Write all website copy in English, including page titles, accessible labels and image descriptions. Keep both versions of the README in sync.
- Name the folder and URL after the design. Keep components, styles and assets inside that folder. Avoid imports from other pages.
- Use `index.tsx` to compose the page and coordinate state. Give components with distinct responsibilities their own files in `components/`.
- Scope styles with CSS Modules. Add folders such as `hooks/` or `shaders/` as needed.
- When the page unmounts, release graphics resources, cancel animations, clear timers and remove subscriptions.

## Add a page

For a design called *Cyberpunk*, create `src/pages/cyberpunk/index.tsx` and export the page component as the default export. Keep its components and styles inside `cyberpunk/`.

In [src/routes.ts](src/routes.ts), append an entry to the existing array. Keep the `PageRoute` type and any existing entries.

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

The registry powers both the home page index and the router. The browser loads the new page's code when someone visits it.

Before submitting changes, open the page from the index and directly by URL. Check mobile and desktop layouts, keyboard navigation and reduced motion. Run `npm run lint` and `npm run build`. For visual changes, include a screenshot or a short recording in your pull request.
