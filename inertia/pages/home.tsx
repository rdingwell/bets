import { Link } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'

export default function Home() {
  const { user } = usePage().props as { user?: { role: string } }

  return (
    <>
      <div className="">
        <h1>Health site data requests</h1>
        <p>
          Request patient data from configured health sites, track per-patient jobs, and upload bulk CSVs.
        </p>
        {user && (
          <div className="flex flex-wrap gap-4 mt-8">
            <Link href="/dashboard/patient-requests" className="button">
              Open dashboard
            </Link>
            <Link href="/hc-preview" className="button">
              Prototype UI preview
            </Link>
          </div>
        )}
      </div>

      <div className="cards">
   
      </div>
    </>
  )
}
