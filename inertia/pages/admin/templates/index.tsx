import { Form, Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'
import AdminPage from '~/components/admin/AdminPage'

type Row = { id: number; name: string; createdAt: string | null }

type Props = { templates: Row[] }

const AdminTemplatesIndex: FC<Props> = ({ templates }) => {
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
          <span>Templates</span>
        </div>
      }
      actions={
        <Link
          href="/admin/templates/create"
          className="min-h-[3rem] px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-[15px] font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25 inline-flex items-center justify-center"
        >
          New template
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
                <th className="text-left font-semibold px-5 py-4 whitespace-nowrap">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {templates.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-5 text-slate-500">
                    No templates yet.
                  </td>
                </tr>
              ) : (
                templates.map((t) => (
                  <tr key={t.id} className="text-slate-800">
                    <td className="px-5 py-4 whitespace-nowrap align-middle">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/admin/templates/${t.id}/edit`}
                          className="min-h-[2.5rem] px-4 py-2 bg-white border border-slate-200 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm inline-flex items-center"
                        >
                          Edit
                        </Link>
                        <Form action={{ url: `/admin/templates/${t.id}`, method: 'delete' }}>
                          <button
                            type="submit"
                            className="min-h-[2.5rem] px-4 py-2 bg-white border border-slate-200 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                          >
                            Delete
                          </button>
                        </Form>
                      </div>
                    </td>
                    <td className="px-5 py-4">{t.name}</td>
                    <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                      {t.createdAt ? new Date(t.createdAt).toLocaleString() : '—'}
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

export default AdminTemplatesIndex
