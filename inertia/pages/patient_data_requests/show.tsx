import { Form, Link } from '@adonisjs/inertia/react'

export default function PatientDataRequestShow(props: {
  request: {
    id: number
    status: string
    patientIdAtSite: string
    periodStart: string | null
    periodEnd: string | null
    errorMessage: string | null
    resultReference: string | null
    bullmqJobId: string | null
    createdAt: string
    healthSite: { id: number; name: string; slug: string }
    batch: { id: number; source: string }
  }
}) {
  const { request: r } = props
  let parsed: unknown = null
  if (r.resultReference) {
    try {
      parsed = JSON.parse(r.resultReference) as unknown
    } catch {
      parsed = r.resultReference
    }
  }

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
        <h2>Result (placeholder)</h2>
        <p className="muted">
          This page will later show FHIR payloads and links to your FHIR server. For now we store a JSON
          summary from the worker.
        </p>
        <pre className="code-block">{JSON.stringify(parsed, null, 2)}</pre>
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
