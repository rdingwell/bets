import { createElement, type ComponentType, type ReactElement, type ReactNode } from 'react'
import { AppToaster } from '../components/AppToaster'

type InertiaRenderArgs = {
  // Inertia's resolved page component (may define static `layout`)
  Component: ComponentType<any>
  props: Record<string, unknown>
  key: number | null
}

/**
 * Mirrors Inertia's default page render (including nested `layout`) and wraps the
 * result in {@link AppToaster} so `usePage()` runs under PageContext.
 */
export function renderInertiaPageWithToaster(args: InertiaRenderArgs): ReactElement {
  const { Component, props, key } = args
  let child = createElement(Component, { key, ...props }) as ReactElement

  const Page = Component as ComponentType<any> & {
    layout?: ((page: ReactElement) => ReactNode) | ComponentType<{ children?: ReactNode }>[]
  }

  if (typeof Page.layout === 'function') {
    child = Page.layout(child) as ReactElement
  } else if (Array.isArray(Page.layout)) {
    const chain = [...Page.layout, child] as unknown[]
    child = chain
      .reverse()
      .reduce(
        (children2: unknown, Layout: unknown) =>
          createElement(Layout as ComponentType<{ children?: ReactNode }>, {
            children: children2 as ReactNode,
            ...props,
          })
      ) as ReactElement
  }

  return <AppToaster>{child}</AppToaster>
}
