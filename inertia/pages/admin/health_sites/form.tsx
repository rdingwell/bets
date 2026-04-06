import { Form, Link } from '@adonisjs/inertia/react'
import { slugFromHealthSiteName } from '~/lib/health_site_slug'
import { useState, type FC } from 'react'

type Site = {
  id: number
  name: string
  slug: string
  systemId: string
  systemIdValue: string
  mrnSystemId: string
  template: string
  isActive: boolean
}

type Props = { site: Site | null }

const AdminHealthSiteForm: FC<Props> = ({ site }) => {
  const isEdit = site !== null
  const action = isEdit
    ? { url: `/admin/health-sites/${site.id}`, method: 'put' as const }
    : { url: '/admin/health-sites', method: 'post' as const }

  const [nameForSlugPreview, setNameForSlugPreview] = useState(site?.name ?? '')
  const slugPreview = slugFromHealthSiteName(nameForSlugPreview)

  return (
    <div className="request-detail p-8">
      <h1>{isEdit ? 'Edit health site' : 'New health site'}</h1>
      <p className="muted mt-2">
        <Link href="/admin/health-sites" className="link">
          ← Health sites
        </Link>
      </p>

      <div className="form-container form-container--wide mt-8">
        <Form action={action}>
          {({ errors }) => (
            <>
              <div>
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  defaultValue={site?.name ?? ''}
                  onInput={(e) => setNameForSlugPreview(e.currentTarget.value)}
                  data-invalid={errors.name ? 'true' : undefined}
                />
                {errors.name && <div>{errors.name}</div>}
              </div>
              <div>
                <label htmlFor="slug-preview">Slug</label>
                <input
                  id="slug-preview"
                  type="text"
                  readOnly
                  tabIndex={-1}
                  className="bg-[var(--gray-1)] cursor-default"
                  value={slugPreview}
                  aria-readonly="true"
                />
                <p className="muted text-sm mt-1">
                  Updates as you type the name; this is what will be saved (unless another site already
                  uses it—in that case a suffix like <code>-2</code> is added).{' '}
                  {isEdit && site ? (
                    <>
                      Saved slug right now: <code>{site.slug}</code>.
                    </>
                  ) : null}
                </p>
              </div>
              <div>
                <label htmlFor="systemId">System ID</label>
                <input
                  id="systemId"
                  name="systemId"
                  type="text"
                  required
                  placeholder="e.g. FHIR identifier system URI"
                  defaultValue={site?.systemId ?? ''}
                  data-invalid={errors.systemId ? 'true' : undefined}
                />
                {errors.systemId && <div>{errors.systemId}</div>}
              </div>
              <div>
                <label htmlFor="systemIdValue">System ID value</label>
                <input
                  id="systemIdValue"
                  name="systemIdValue"
                  type="text"
                  required
                  defaultValue={site?.systemIdValue ?? ''}
                  data-invalid={errors.systemIdValue ? 'true' : undefined}
                />
                {errors.systemIdValue && <div>{errors.systemIdValue}</div>}
              </div>
              <div>
                <label htmlFor="mrnSystemId">MRN system ID</label>
                <input
                  id="mrnSystemId"
                  name="mrnSystemId"
                  type="text"
                  required
                  placeholder="e.g. MRN namespace / system URI"
                  defaultValue={site?.mrnSystemId ?? ''}
                  data-invalid={errors.mrnSystemId ? 'true' : undefined}
                />
                {errors.mrnSystemId && <div>{errors.mrnSystemId}</div>}
              </div>
              <div>
                <label htmlFor="template">Template</label>
                <textarea
                  id="template"
                  name="template"
                  required
                  rows={10}
                  defaultValue={site?.template ?? ''}
                  data-invalid={errors.template ? 'true' : undefined}
                />
                {errors.template && <div>{errors.template}</div>}
              </div>
              <div>
                <label htmlFor="isActive">Active</label>
                <select
                  id="isActive"
                  name="isActive"
                  defaultValue={site?.isActive ? '1' : '0'}
                  data-invalid={errors.isActive ? 'true' : undefined}
                >
                  <option value="1">Yes</option>
                  <option value="0">No</option>
                </select>
                {errors.isActive && <div>{errors.isActive}</div>}
              </div>
              <div>
                <button type="submit" className="button">
                  {isEdit ? 'Save changes' : 'Create site'}
                </button>
              </div>
            </>
          )}
        </Form>
      </div>
    </div>
  )
}

export default AdminHealthSiteForm
