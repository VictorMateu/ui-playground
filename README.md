<div align="center">

**English** · [Español](README.es.md)

# UI Playground

**An interactive collection of interfaces built with React and TypeScript.**

[Open the playground](https://ui-playground-delta-six.vercel.app/) · [Explore the source](src/pages/) · [Run locally](#run-locally)

</div>

[![A glowing sunset over a mountain lake. Open UI Playground.](docs/home.png)](https://ui-playground-delta-six.vercel.app/)

## From interaction to implementation

What makes a dial feel physical? How does light move across a surface? How do you keep a beat steady while the screen is busy?

UI Playground explores these questions through working interfaces. Each page has its own visual language, controls and implementation. Open **Index** in the [live site](https://ui-playground-delta-six.vercel.app/), pick a design and try it. Then follow its URL to the matching folder in [`src/pages/`](src/pages/).

## How to read the code

| Start with | What to look for |
| --- | --- |
| [Page registry](src/routes.ts) | How URLs map to designs and when each page loads. |
| `index.tsx` inside a page | How the components fit together and where state lives. |
| Components and CSS Modules | How layout, materials, motion and input work together. |
| Page-specific hooks and modules | How browser APIs such as Canvas, WebGL and Web Audio handle graphics, timing and sound. |

The project uses **React, TypeScript, Vite and React Router**. Each design keeps its components, styles, assets and logic in its own folder. Pages share a router and can evolve independently.

## Run locally

Use Node.js 24 and npm. No backend, API keys or environment variables are needed.

~~~sh
git clone https://github.com/VictorMateu/ui-playground.git
cd ui-playground
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Run `npm run lint` to check the code, `npm run build` to type-check and build, and `npm run preview` to serve the production build locally.

## Add a design

1. Create `src/pages/<design-name>/index.tsx` and export the page component as the default export.
2. Keep the implementation inside that folder. Split components by responsibility, scope styles with CSS Modules and release resources when the page unmounts.
3. Add a path, title and lazy import to [`src/routes.ts`](src/routes.ts). The home page index reads from the same registry.
4. Write interface copy and accessible labels in English. Test direct navigation, keyboard controls, reduced motion and mobile layouts. Include a screenshot or short recording with visual changes.
