import { Form, Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'

type EditUser = {
  id: number
  email: string
  fullName: string | null
  role: string
}

type Props = { editUser: EditUser }

const AdminUserEdit: FC<Props> = ({ editUser }) => {
  return (
    <div className="request-detail p-8">
      <h1>Edit user</h1>
      <p className="muted mt-2">
        <Link href="/admin/users" className="link">
          ← Users
        </Link>
      </p>
      <p className="mt-4">
        <span className="text-gray-600">Email</span>
        <br />
        <strong>{editUser.email}</strong>
        <span className="muted text-sm"> (sign-in identifier; not editable here)</span>
      </p>

      <div className="form-container form-container--wide mt-8">
        <Form action={{ url: `/admin/users/${editUser.id}`, method: 'put' }}>
          {({ errors }) => (
            <>
              <div>
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  defaultValue={editUser.fullName ?? ''}
                  data-invalid={errors.fullName ? 'true' : undefined}
                />
                {errors.fullName && <div>{errors.fullName}</div>}
              </div>
              <div>
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  name="role"
                  defaultValue={editUser.role}
                  data-invalid={errors.role ? 'true' : undefined}
                >
                  <option value="requester">Requester</option>
                  <option value="admin">Admin</option>
                </select>
                {errors.role && <div>{errors.role}</div>}
              </div>
              <div>
                <button type="submit" className="button">
                  Save changes
                </button>
              </div>
            </>
          )}
        </Form>
      </div>
    </div>
  )
}

export default AdminUserEdit
