import { Form, Link } from '@adonisjs/inertia/react'
import type { FC } from 'react'

type Row = { id: number; name: string; createdAt: string | null }

type Props = { templates: Row[] }

const AdminTemplatesIndex: FC<Props> = ({ templates }) => {
  return (
    <div className="request-detail p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Liquid templates</h1>
        <Link href="/admin/templates/create" className="button">
          New template
        </Link>
      </div>
      <p className="muted mt-2">
        <Link href="/admin" className="link">
          Admin
        </Link>
        {' / '}
        Templates
      </p>

      <div className="table-wrap mt-6">
        <table className="data-table">
          <thead>
            <tr>
              <th className="whitespace-nowrap w-1">Actions</th>
              <th>Name</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {templates.length === 0 ? (
              <tr>
                <td colSpan={3} className="muted">
                  No templates yet.
                </td>
              </tr>
            ) : (
              templates.map((t) => (
                <tr key={t.id}>
                  <td className="whitespace-nowrap align-middle">
                    <div className="row-actions">
                      <Link href={`/admin/templates/${t.id}/edit`} className="button button--small">
                        Edit
                      </Link>
                      <Form action={{ url: `/admin/templates/${t.id}`, method: 'delete' }}>
                        <button type="submit" className="button button--small button--ghost">
                          Delete
                        </button>
                      </Form>
                    </div>
                  </td>
                  <td>{t.name}</td>
                  <td className="muted text-sm">
                    {t.createdAt ? new Date(t.createdAt).toLocaleString() : '—'}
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

export default AdminTemplatesIndex
