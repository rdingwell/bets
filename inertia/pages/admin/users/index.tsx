import { Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'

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
    <div className="request-detail p-8">
      <h1>Users</h1>
      <p className="muted mt-2">
        <Link href="/admin" className="link">
          Admin
        </Link>
        {' / '}
        Users
      </p>

      <div className="table-wrap mt-6">
        <table className="data-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td>
                <td>{u.fullName ?? '—'}</td>
                <td>
                  <span className="badge">{u.role}</span>
                </td>
                <td>
                  <Link href={`/admin/users/${u.id}/edit`} className="link">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminUsersIndex
