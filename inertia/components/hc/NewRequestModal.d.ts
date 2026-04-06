import type { FC } from 'react'

export type NewRequestModalSubmitPayload =
  | {
      healthSiteId: number
      patients: Array<{ patientIdAtSite: string; periodStart: string; periodEnd: string }>
    }
  | { site: string; patientIds: string[]; startDate: string; endDate: string }

export interface NewRequestModalProps {
  onClose: () => void
  onSubmit: (payload: NewRequestModalSubmitPayload) => void
  healthSites?: Array<{ id: number; name: string }>
}

declare const NewRequestModal: FC<NewRequestModalProps>
export default NewRequestModal
