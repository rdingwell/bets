import { Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'

type SiteRow = {
  id: number
  name: string
  slug: string
  systemId: string
  mrnSystemId: string
  isActive: boolean
  createdAt: string | null
}

type Props = { sites: SiteRow[] }

const AdminHealthSitesIndex: FC<Props> = ({ sites }) => {
  return (
    <div className="request-detail p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Health sites</h1>
        <Link href="/admin/health-sites/create" className="button">
          Add site
        </Link>
      </div>
      <p className="muted mt-2">
        <Link href="/admin" className="link">
          Admin
        </Link>
        {' / '}
        Health sites
      </p>

      <div className="table-wrap mt-6">
        <table className="data-table">
          <thead>
            <tr>
              <th className="whitespace-nowrap w-1">Actions</th>
              <th>Name</th>
              <th>Slug</th>
              <th>System ID</th>
              <th>MRN system ID</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {sites.length === 0 ? (
              <tr>
                <td colSpan={6} className="muted">
                  No health sites yet.
                </td>
              </tr>
            ) : (
              sites.map((s) => (
                <tr key={s.id}>
                  <td className="whitespace-nowrap align-middle">
                    <Link
                      href={`/admin/health-sites/${s.id}/edit`}
                      className="button button--small"
                    >
                      Edit
                    </Link>
                  </td>
                  <td>{s.name}</td>
                  <td>
                    <code className="text-sm">{s.slug}</code>
                  </td>
                  <td className="muted max-w-[200px] truncate" title={s.systemId}>
                    {s.systemId || '—'}
                  </td>
                  <td className="muted max-w-[200px] truncate" title={s.mrnSystemId}>
                    {s.mrnSystemId || '—'}
                  </td>
                  <td>
                    {s.isActive ? (
                      <span className="badge badge--completed">Active</span>
                    ) : (
                      <span className="badge">Inactive</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminHealthSitesIndex
