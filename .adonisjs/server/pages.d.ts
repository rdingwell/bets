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
    'auth/login': ExtractProps<(typeof import('../../inertia/pages/auth/login.tsx'))['default']>
    'auth/signup': ExtractProps<(typeof import('../../inertia/pages/auth/signup.tsx'))['default']>
    'errors/not_found': ExtractProps<(typeof import('../../inertia/pages/errors/not_found.tsx'))['default']>
    'errors/server_error': ExtractProps<(typeof import('../../inertia/pages/errors/server_error.tsx'))['default']>
    'hc/preview': ExtractProps<(typeof import('../../inertia/pages/hc/preview.tsx'))['default']>
    'home': ExtractProps<(typeof import('../../inertia/pages/home.tsx'))['default']>
    'patient_data_requests/dashboard': ExtractProps<(typeof import('../../inertia/pages/patient_data_requests/dashboard.tsx'))['default']>
    'patient_data_requests/show': ExtractProps<(typeof import('../../inertia/pages/patient_data_requests/show.tsx'))['default']>
    'admin/dashboard': ExtractProps<(typeof import('../../inertia/pages/admin/dashboard.tsx'))['default']>
    'admin/health_sites/index': ExtractProps<(typeof import('../../inertia/pages/admin/health_sites/index.tsx'))['default']>
    'admin/health_sites/form': ExtractProps<(typeof import('../../inertia/pages/admin/health_sites/form.tsx'))['default']>
    'admin/users/edit': ExtractProps<(typeof import('../../inertia/pages/admin/users/edit.tsx'))['default']>
    'admin/users/index': ExtractProps<(typeof import('../../inertia/pages/admin/users/index.tsx'))['default']>
    'admin/templates/index': ExtractProps<(typeof import('../../inertia/pages/admin/templates/index.tsx'))['default']>
    'admin/templates/form': ExtractProps<(typeof import('../../inertia/pages/admin/templates/form.tsx'))['default']>
    'review/show': ExtractProps<(typeof import('../../inertia/pages/review/show.tsx'))['default']>
    'review/components/PatientBanner': ExtractProps<(typeof import('../../inertia/pages/review/components/PatientBanner.tsx'))['default']>
    'review/components/Badge': ExtractProps<(typeof import('../../inertia/pages/review/components/Badge.tsx'))['default']>
    'review/resource_types/ResourceTypeSection': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/ResourceTypeSection.tsx'))['default']>
    'review/resource_types/GenericResourceTypePanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/GenericResourceTypePanel.tsx'))['default']>
    'review/resource_types/ObservationsPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/ObservationsPanel.tsx'))['default']>
    'review/resource_types/ConditionsPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/ConditionsPanel.tsx'))['default']>
    'review/resource_types/MedicationRequestPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/MedicationRequestPanel.tsx'))['default']>
    'review/lib/fhir_display': ExtractProps<(typeof import('../../inertia/pages/review/lib/fhir_display.ts'))['default']>
    'review/resource_types/CarePlanPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/CarePlanPanel.tsx'))['default']>
    'review/resource_types/EncounterPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/EncounterPanel.tsx'))['default']>
    'review/lib/bundle_reference_index': ExtractProps<(typeof import('../../inertia/pages/review/lib/bundle_reference_index.ts'))['default']>
    'review/lib/display_for_resource': ExtractProps<(typeof import('../../inertia/pages/review/lib/display_for_resource.ts'))['default']>
    'review/lib/fhir_resource_helpers': ExtractProps<(typeof import('../../inertia/pages/review/lib/fhir_resource_helpers.ts'))['default']>
    'review/resource_types/ProcedurePanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/ProcedurePanel.tsx'))['default']>
    'review/resource_types/ImmunizationPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/ImmunizationPanel.tsx'))['default']>
    'review/resource_types/MedicationAdministrationPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/MedicationAdministrationPanel.tsx'))['default']>
    'review/resource_types/PatientPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/PatientPanel.tsx'))['default']>
    'review/resource_types/DiagnosticReportPanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/DiagnosticReportPanel.tsx'))['default']>
    'review/resource_types/DocumentReferencePanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/DocumentReferencePanel.tsx'))['default']>
    'review/components/RawFhirModal': ExtractProps<(typeof import('../../inertia/pages/review/components/RawFhirModal.tsx'))['default']>
    'review/lib/search_context': ExtractProps<(typeof import('../../inertia/pages/review/lib/search_context.ts'))['default']>
    'review/components/Highlight': ExtractProps<(typeof import('../../inertia/pages/review/components/Highlight.tsx'))['default']>
    'review/lib/bundle_resource_index': ExtractProps<(typeof import('../../inertia/pages/review/lib/bundle_resource_index.ts'))['default']>
    'review/lib/resource_index_context': ExtractProps<(typeof import('../../inertia/pages/review/lib/resource_index_context.ts'))['default']>
    'review/components/ResourceLink': ExtractProps<(typeof import('../../inertia/pages/review/components/ResourceLink.tsx'))['default']>
    'review/resource_types/TimelinePanel': ExtractProps<(typeof import('../../inertia/pages/review/resource_types/TimelinePanel.tsx'))['default']>
    'review/lib/use_auto_expand': ExtractProps<(typeof import('../../inertia/pages/review/lib/use_auto_expand.ts'))['default']>
    'review/components/TrendModal': ExtractProps<(typeof import('../../inertia/pages/review/components/TrendModal.tsx'))['default']>
    'review/analysis/AnalysisContainer': ExtractProps<(typeof import('../../inertia/pages/review/analysis/AnalysisContainer.tsx'))['default']>
    'review/analysis/FhirPathConsole': ExtractProps<(typeof import('../../inertia/pages/review/analysis/FhirPathConsole.tsx'))['default']>
    'review/analysis/LlmChat': ExtractProps<(typeof import('../../inertia/pages/review/analysis/LlmChat.tsx'))['default']>
    'review/analysis/CqlConsole': ExtractProps<(typeof import('../../inertia/pages/review/analysis/CqlConsole.tsx'))['default']>
  }
}
