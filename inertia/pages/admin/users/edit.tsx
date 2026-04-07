import { Form, Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'
import AdminPage from '~/components/admin/AdminPage'

type EditUser = {
  id: number
  email: string
  fullName: string | null
  role: string
}

type Props = { editUser: EditUser }

const AdminUserEdit: FC<Props> = ({ editUser }) => {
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
          <Link href="/admin/users" className="underline">
            Users
          </Link>
          <span>/</span>
          <span>Edit</span>
        </div>
      }
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <div className="text-base font-semibold text-slate-900">Edit user</div>
        <div className="mt-1">
          <Link href="/admin/users" className="text-sm text-slate-600 underline">
            ← Users
          </Link>
        </div>

        <div className="mt-5 text-sm text-slate-700">
          <div className="text-slate-600">Email</div>
          <div className="font-semibold text-slate-900 mt-1">{editUser.email}</div>
          <div className="text-slate-500 mt-1">(sign-in identifier; not editable here)</div>
        </div>

        <div className="mt-6">
          <Form action={{ url: `/admin/users/${editUser.id}`, method: 'put' }}>
            {({ errors }) => (
              <div className="grid gap-5">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
                    Full name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    defaultValue={editUser.fullName ?? ''}
                    data-invalid={errors.fullName ? 'true' : undefined}
                    className="mt-2 w-full min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  />
                  {errors.fullName && <div className="text-sm text-red-600 mt-2">{errors.fullName}</div>}
                </div>

                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-slate-700">
                    Role
                  </label>
                  <select
                    id="role"
                    name="role"
                    defaultValue={editUser.role}
                    data-invalid={errors.role ? 'true' : undefined}
                    className="mt-2 w-full min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  >
                    <option value="requester">Requester</option>
                    <option value="admin">Admin</option>
                  </select>
                  {errors.role && <div className="text-sm text-red-600 mt-2">{errors.role}</div>}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="min-h-[3rem] px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-[15px] font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25"
                  >
                    Save changes
                  </button>
                </div>
              </div>
            )}
          </Form>
        </div>
      </div>
    </AdminPage>
  )
}

export default AdminUserEdit
