import { type FC, useMemo } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { refLabel } from '../lib/fhir_resource_helpers'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  patients: any[]
  onRaw: (r: any) => void
}

function humanName(p: any): string {
  const names = Array.isArray(p?.name) ? p.name : []
  const n = names[0]
  if (!n) return '—'
  const text = typeof n.text === 'string' ? n.text : ''
  if (text) return text
  const given = Array.isArray(n.given) ? n.given.filter((g: unknown) => typeof g === 'string') : []
  const family = typeof n.family === 'string' ? n.family : ''
  const full = `${given.join(' ')} ${family}`.trim()
  return full || '—'
}

function telecomLines(p: any): string[] {
  const t = Array.isArray(p?.telecom) ? p.telecom : []
  return t
    .map((x: any) => {
      const use = typeof x?.use === 'string' ? `${x.use} ` : ''
      const system = typeof x?.system === 'string' ? x.system : ''
      const value = typeof x?.value === 'string' ? x.value : ''
      return value ? `${use}${system}: ${value}`.trim() : ''
    })
    .filter(Boolean)
}

function addressLines(p: any): string[] {
  const addrs = Array.isArray(p?.address) ? p.address : []
  return addrs.map((a: any) => {
    const lines = Array.isArray(a?.line) ? a.line.filter((l: unknown) => typeof l === 'string') : []
    const city = typeof a?.city === 'string' ? a.city : ''
    const state = typeof a?.state === 'string' ? a.state : ''
    const postal = typeof a?.postalCode === 'string' ? a.postalCode : ''
    const country = typeof a?.country === 'string' ? a.country : ''
    const parts = [...lines, [city, state, postal].filter(Boolean).join(', '), country].filter(Boolean)
    const use = typeof a?.use === 'string' ? `[${a.use}] ` : ''
    return parts.length ? `${use}${parts.join(' · ')}` : ''
  }).filter(Boolean)
}

const PatientPanel: FC<Props> = ({ patients, onRaw }) => {
  const sorted = useMemo(() => {
    const list = [...patients]
    list.sort((a, b) => humanName(a).localeCompare(humanName(b)))
    return list
  }, [patients])

  return (
    <ResourceTypeSection
      title="Patient"
      subtitle="Demographics, identifiers, contact, and linked practitioners / organizations."
      count={patients.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No patient resources in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((p, idx) => {
            const id = typeof p?.id === 'string' ? p.id : `idx-${idx}`
            const ids = Array.isArray(p?.identifier) ? p.identifier : []
            const comms = Array.isArray(p?.communication) ? p.communication : []
            const gps = Array.isArray(p?.generalPractitioner) ? p.generalPractitioner : []
            const managing = p?.managingOrganization

            return (
              <div key={id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{humanName(p)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {typeof p?.gender === 'string' && p.gender ? (
                          <Badge tone="slate">{p.gender}</Badge>
                        ) : null}
                        {typeof p?.birthDate === 'string' && p.birthDate ? (
                          <Badge tone="slate">{`DOB ${p.birthDate}`}</Badge>
                        ) : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(p)}
                    >
                      Raw
                    </button>
                  </div>
                </div>
                <div className="px-5 sm:px-8 py-5 space-y-4 text-sm">
                  {typeof p?.id === 'string' ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Id</div>
                      <div className="text-slate-800 mt-1 font-mono text-[13px]">{p.id}</div>
                    </div>
                  ) : null}

                  {ids.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Identifiers
                      </div>
                      <ul className="list-disc list-inside text-slate-800 font-mono text-[13px]">
                        {ids.map((ident: any, i: number) => {
                          const system = typeof ident?.system === 'string' ? ident.system : ''
                          const value = typeof ident?.value === 'string' ? ident.value : ''
                          return <li key={i}>{value ? `${system ? `${system} · ` : ''}${value}` : '—'}</li>
                        })}
                      </ul>
                    </div>
                  ) : null}

                  {telecomLines(p).length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Telecom</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {telecomLines(p).map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {addressLines(p).length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Address</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {addressLines(p).map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {comms.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Communication
                      </div>
                      <ul className="list-disc list-inside text-slate-800">
                        {comms.map((c: any, i: number) => (
                          <li key={i}>{fhirStringish(c?.language) || '—'}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {gps.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        General practitioner
                      </div>
                      <ul className="list-disc list-inside text-slate-800">
                        {gps.map((r: any, i: number) => (
                          <li key={i}>{refLabel(r)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {managing ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Managing organization
                      </div>
                      <div className="text-slate-800 mt-1">{refLabel(managing)}</div>
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </ResourceTypeSection>
  )
}

export default PatientPanel
