import type { ComponentType } from 'react'

type PageRoute = {
  path: string
  title: string
  Page: ComponentType
}

export const routes: PageRoute[] = []
