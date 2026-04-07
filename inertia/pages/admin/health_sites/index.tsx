import { Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'
import AdminPage from '~/components/admin/AdminPage'

type SiteRow = {
  id: number
  name: string
  slug: string
  templateName: string
  isActive: boolean
  createdAt: string | null
}

type Props = { sites: SiteRow[] }

const AdminHealthSitesIndex: FC<Props> = ({ sites }) => {
  return (
    <AdminPage
      title="Admin"
      subtitle="Manage templates, health sites, and user access"
      crumbs={
        <div className="flex items-center gap-2">
          <Link href="/admin" className="underline">
            Admin
          </Link>
          <span>/</span>
          <span>Health sites</span>
        </div>
      }
      actions={
        <Link
          href="/admin/health-sites/create"
          className="min-h-[3rem] px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-[15px] font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25 inline-flex items-center justify-center"
        >
          Add site
        </Link>
      }
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="text-left font-semibold px-5 py-4 whitespace-nowrap w-1">Actions</th>
                <th className="text-left font-semibold px-5 py-4">Name</th>
                <th className="text-left font-semibold px-5 py-4">Slug</th>
                <th className="text-left font-semibold px-5 py-4">Template</th>
                <th className="text-left font-semibold px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sites.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-5 text-slate-500">
                    No health sites yet.
                  </td>
                </tr>
              ) : (
                sites.map((s) => (
                  <tr key={s.id} className="text-slate-800">
                    <td className="px-5 py-4 whitespace-nowrap align-middle">
                      <Link
                        href={`/admin/health-sites/${s.id}/edit`}
                        className="min-h-[2.5rem] px-4 py-2 bg-white border border-slate-200 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm inline-flex items-center"
                      >
                        Edit
                      </Link>
                    </td>
                    <td className="px-5 py-4">{s.name}</td>
                    <td className="px-5 py-4">
                      <code className="text-[13px] text-slate-700">{s.slug}</code>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{s.templateName}</td>
                    <td className="px-5 py-4">
                      {s.isActive ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium">
                          Inactive
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPage>
  )
}

export default AdminHealthSitesIndex
