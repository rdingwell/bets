import { Link } from '@adonisjs/inertia/react'

export default function AdminDashboard() {
  return (
    <div className="request-detail p-8">
      <h1>Admin</h1>
      <p className="muted mt-2">Manage health site configuration and user accounts.</p>
      <ul className="mt-8 flex flex-col gap-3 text-base">
        <li>
          <Link href="/admin/health-sites" className="link">
            Health sites
          </Link>
          <span className="muted"> — name, slug, base URL, active flag</span>
        </li>
        <li>
          <Link href="/admin/users" className="link">
            Users
          </Link>
          <span className="muted"> — display name and role</span>
        </li>
      </ul>
      <p className="mt-10">
        <Link href="/dashboard/patient-requests" className="link">
          ← Back to dashboard
        </Link>
      </p>
    </div>
  )
}
