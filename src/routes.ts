import { lazy, type ComponentType } from 'react'

type PageRoute = {
  path: string
  title: string
  Page: ComponentType
}

export const routes: PageRoute[] = [
  { path: '/forma', title: 'Forma', Page: lazy(() => import('./pages/forma')) },
]
