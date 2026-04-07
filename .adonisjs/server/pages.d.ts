import '@adonisjs/inertia/types'

import type React from 'react'
import type { Prettify } from '@adonisjs/core/types/common'

type ExtractProps<T> =
  T extends React.FC<infer Props>
    ? Prettify<Omit<Props, 'children'>>
    : T extends React.Component<infer Props>
      ? Prettify<Omit<Props, 'children'>>
      : never

declare module '@adonisjs/inertia/types' {
  export interface InertiaPages {
    'admin/dashboard': ExtractProps<(typeof import('../../inertia/pages/admin/dashboard.tsx'))['default']>
    'admin/health_sites/form': ExtractProps<(typeof import('../../inertia/pages/admin/health_sites/form.tsx'))['default']>
    'admin/health_sites/index': ExtractProps<(typeof import('../../inertia/pages/admin/health_sites/index.tsx'))['default']>
    'admin/templates/form': ExtractProps<(typeof import('../../inertia/pages/admin/templates/form.tsx'))['default']>
    'admin/templates/index': ExtractProps<(typeof import('../../inertia/pages/admin/templates/index.tsx'))['default']>
    'admin/users/edit': ExtractProps<(typeof import('../../inertia/pages/admin/users/edit.tsx'))['default']>
    'admin/users/index': ExtractProps<(typeof import('../../inertia/pages/admin/users/index.tsx'))['default']>
    'auth/login': ExtractProps<(typeof import('../../inertia/pages/auth/login.tsx'))['default']>
    'auth/signup': ExtractProps<(typeof import('../../inertia/pages/auth/signup.tsx'))['default']>
    'errors/not_found': ExtractProps<(typeof import('../../inertia/pages/errors/not_found.tsx'))['default']>
    'errors/server_error': ExtractProps<(typeof import('../../inertia/pages/errors/server_error.tsx'))['default']>
    'hc/preview': ExtractProps<(typeof import('../../inertia/pages/hc/preview.tsx'))['default']>
    'home': ExtractProps<(typeof import('../../inertia/pages/home.tsx'))['default']>
    'patient_data_requests/dashboard': ExtractProps<(typeof import('../../inertia/pages/patient_data_requests/dashboard.tsx'))['default']>
    'patient_data_requests/show': ExtractProps<(typeof import('../../inertia/pages/patient_data_requests/show.tsx'))['default']>
  }
}
