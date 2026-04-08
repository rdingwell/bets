import './css/app.css'
import { client } from './client'
import { createRoot } from 'react-dom/client'
import { createInertiaApp } from '@inertiajs/react'
import { TuyauProvider } from '@adonisjs/inertia/react'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'
import DefaultLayout from './layouts/default'
import { renderInertiaPageWithToaster } from './lib/renderInertiaPage'
import type { Data } from '@generated/data'

const appName = import.meta.env.VITE_APP_NAME || 'AdonisJS'

createInertiaApp({
  title: (title) => (title ? `${title} - ${appName}` : appName),
  resolve: (name) => {
    return resolvePageComponent(
      `./pages/${name}.tsx`,
      import.meta.glob('./pages/**/*.tsx'),
      (page: React.ReactElement<Data.SharedProps>) => {
        const isFullBleed =
          name.startsWith('patient_data_requests/') ||
          name === 'patient_data_requests/dashboard' ||
          name.startsWith('hc/') ||
          name.startsWith('admin/') ||
          name.startsWith('review/')
        return isFullBleed ? page : <DefaultLayout>{page}</DefaultLayout>
      }
    )
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <TuyauProvider client={client}>
        <App {...props}>{(args) => renderInertiaPageWithToaster(args)}</App>
      </TuyauProvider>
    )
  },
  progress: {
    color: '#4B5563',
  },
})
