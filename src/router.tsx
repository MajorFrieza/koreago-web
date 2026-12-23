import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router'
import { NotFoundPage, RouteErrorPage } from '@/components/error-pages'
import { Home, type View } from './home'

const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFoundPage,
})

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (search: Record<string, unknown>): { view?: View } => ({
    view: search.view === 'practice' || search.view === 'badges' ? search.view : undefined,
  }),
  component: Home,
})

const routeTree = rootRoute.addChildren([homeRoute])

export function getRouter() {
  return createRouter({
    routeTree,
    // Matches Vite's `base`, so links work under /koreago-web/ on GitHub Pages.
    basepath: import.meta.env.BASE_URL,
    defaultErrorComponent: RouteErrorPage,
    scrollRestoration: true,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
