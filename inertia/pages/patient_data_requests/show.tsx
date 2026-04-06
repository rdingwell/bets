import { Form, Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'
import type { JsonValue } from '~/types/json_value'

type ShowProps = {
  request: {
    id: number
    status: string
    patientIdAtSite: string
    periodStart: string | null
    periodEnd: string | null
    errorMessage: string | null
    resultReference: string | null
    resultJson: JsonValue | null
    fhirPatientResourceId: string | null
    bullmqJobId: string | null
    createdAt: string
    healthSite: { id: number; name: string; slug: string }
    batch: { id: number; source: string }
  }
}

const PatientDataRequestShow: FC<ShowProps> = (props) => {
  const { request: r } = props
  let legacyReferenceParsed: unknown = null
  if (r.resultReference) {
    try {
      legacyReferenceParsed = JSON.parse(r.resultReference) as unknown
    } catch {
      legacyReferenceParsed = r.resultReference
    }
  }
  const displayPayload = r.resultJson ?? legacyReferenceParsed

  return (
    <div className="request-detail">
      <p>
        <Link href="/dashboard/patient-requests" className="link">
          ← Back to dashboard
        </Link>
      </p>
      <h1>Request #{r.id}</h1>
      <dl className="detail-grid">
        <dt>Status</dt>
        <dd>
          <span className={`badge badge--${r.status}`}>{r.status}</span>
        </dd>
        <dt>Health site</dt>
        <dd>
          {r.healthSite.name} ({r.healthSite.slug})
        </dd>
        <dt>Patient ID at site</dt>
        <dd>{r.patientIdAtSite}</dd>
        <dt>Period</dt>
        <dd>
          {r.periodStart} → {r.periodEnd}
        </dd>
        <dt>Batch</dt>
        <dd>
          #{r.batch.id} · {r.batch.source}
        </dd>
        <dt>Created</dt>
        <dd>{new Date(r.createdAt).toLocaleString()}</dd>
        {r.bullmqJobId && (
          <>
            <dt>BullMQ job</dt>
            <dd className="muted">{r.bullmqJobId}</dd>
          </>
        )}
        {r.errorMessage && (
          <>
            <dt>Error</dt>
            <dd className="error">{r.errorMessage}</dd>
          </>
        )}
      </dl>

      <section>
        <h2>Result summary (JSON)</h2>
        <p className="muted">
          Structured metadata from the worker (resource counts, validation notes, errors, etc.). Raw FHIR
          bundles are not stored here. Legacy rows may only have <code>result_reference</code>.
        </p>
        <pre className="code-block">
          {displayPayload === null ? 'null' : JSON.stringify(displayPayload, null, 2)}
        </pre>
      </section>

      {(r.status === 'failed' || r.status === 'completed') && (
        <Form action={`/dashboard/patient-requests/${r.id}/requeue`} method="post">
          <button type="submit" className="button">
            Requeue job
          </button>
        </Form>
      )}
    </div>
  )
}

export default PatientDataRequestShow
