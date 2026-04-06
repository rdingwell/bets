import { client } from './client'
import ReactDOMServer from 'react-dom/server'
import { createInertiaApp } from '@inertiajs/react'
import { TuyauProvider } from '@adonisjs/inertia/react'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'
import DefaultLayout from './layouts/default'
import { renderInertiaPageWithToaster } from './lib/renderInertiaPage'
import type { Data } from '@generated/data'

export default function render(page: any) {
  return createInertiaApp({
    page,
    render: ReactDOMServer.renderToString,
    resolve: (name) => {
      return resolvePageComponent(
        `./pages/${name}.tsx`,
        import.meta.glob('./pages/**/*.tsx', { eager: true }),
        (p: React.ReactElement<Data.SharedProps>) => {
          const isFullBleed =
            name.startsWith('patient_data_requests/') ||
            name === 'patient_data_requests/dashboard' ||
            name.startsWith('hc/')
          return isFullBleed ? p : <DefaultLayout>{p}</DefaultLayout>
        }
      )
    },
    setup: ({ App, props }) => {
      return (
        <TuyauProvider client={client}>
          <App {...props}>{(args) => renderInertiaPageWithToaster(args)}</App>
        </TuyauProvider>
      )
    },
  })
}
