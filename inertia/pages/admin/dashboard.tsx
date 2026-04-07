import { Link } from '@adonisjs/inertia/react'
import AdminPage from '~/components/admin/AdminPage'

export default function AdminDashboard() {
  return (
    <AdminPage title="Admin" subtitle="Manage templates, health sites, and user access">
      <div className="grid gap-5 md:grid-cols-3">
        <Link
          href="/admin/templates"
          className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 hover:bg-slate-50 transition-colors"
        >
          <div className="text-base font-semibold text-slate-900">Liquid templates</div>
          <div className="text-sm text-slate-600 mt-2">Reusable Liquid documents</div>
        </Link>
        <Link
          href="/admin/health-sites"
          className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 hover:bg-slate-50 transition-colors"
        >
          <div className="text-base font-semibold text-slate-900">Health sites</div>
          <div className="text-sm text-slate-600 mt-2">Template + JSON config + slug + active flag</div>
        </Link>
        <Link
          href="/admin/users"
          className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 hover:bg-slate-50 transition-colors"
        >
          <div className="text-base font-semibold text-slate-900">Users</div>
          <div className="text-sm text-slate-600 mt-2">Display name and role</div>
        </Link>
      </div>

      <div className="pt-2">
        <Link href="/dashboard/patient-requests" className="text-sm text-slate-600 underline">
          ← Back to dashboard
        </Link>
      </div>
    </AdminPage>
  )
}
