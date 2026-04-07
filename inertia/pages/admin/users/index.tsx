import { Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'
import AdminPage from '~/components/admin/AdminPage'

type UserRow = {
  id: number
  email: string
  fullName: string | null
  role: string
  createdAt: string | null
}

type Props = { users: UserRow[] }

const AdminUsersIndex: FC<Props> = ({ users }) => {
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
          <span>Users</span>
        </div>
      }
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="text-left font-semibold px-5 py-4">Email</th>
                <th className="text-left font-semibold px-5 py-4">Name</th>
                <th className="text-left font-semibold px-5 py-4">Role</th>
                <th className="text-left font-semibold px-5 py-4 w-1" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id} className="text-slate-800">
                  <td className="px-5 py-4 whitespace-nowrap">{u.email}</td>
                  <td className="px-5 py-4">{u.fullName ?? '—'}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <Link
                      href={`/admin/users/${u.id}/edit`}
                      className="min-h-[2.5rem] px-4 py-2 bg-white border border-slate-200 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm inline-flex items-center"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPage>
  )
}

export default AdminUsersIndex
