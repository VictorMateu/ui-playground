import { lazy, type ComponentType } from 'react'

type PageRoute = {
  path: string
  title: string
  Page: ComponentType
}

export const routes: PageRoute[] = [
  { path: '/orbit', title: 'Orbit', Page: lazy(() => import('./pages/orbit')) },
  {
    path: '/frequency',
    title: 'Frequency',
    Page: lazy(() => import('./pages/frequency')),
  },
  { path: '/forma', title: 'Forma', Page: lazy(() => import('./pages/forma')) },
]
