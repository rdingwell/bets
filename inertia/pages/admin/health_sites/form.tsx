import { Form, Link } from '@adonisjs/inertia/react'
import JsonConfigurationEditor from '~/components/admin/JsonConfigurationEditor'
import { formatJsonForEditor } from '~/lib/format_json_for_editor'
import { slugFromHealthSiteName } from '~/lib/health_site_slug'
import { useEffect, useState, type FC } from 'react'

type TemplateOption = { id: number; name: string }

type Site = {
  id: number
  name: string
  slug: string
  templateId: number
  configuration: string
  isActive: boolean
}

type Props = {
  site: Site | null
  templates: TemplateOption[]
}

const AdminHealthSiteForm: FC<Props> = ({ site, templates }) => {
  const isEdit = site !== null
  const action =
    site !== null
      ? { url: `/admin/health-sites/${site.id}`, method: 'put' as const }
      : { url: '/admin/health-sites', method: 'post' as const }

  const defaultTemplateId = templates[0]?.id ?? 0

  const [nameForSlugPreview, setNameForSlugPreview] = useState(site?.name ?? '')
  const [configuration, setConfiguration] = useState(formatJsonForEditor(site?.configuration ?? '{}'))
  const slugPreview = slugFromHealthSiteName(nameForSlugPreview)

  useEffect(() => {
    setNameForSlugPreview(site?.name ?? '')
    setConfiguration(formatJsonForEditor(site?.configuration ?? '{}'))
  }, [site?.id, site?.name, site?.configuration])

  if (templates.length === 0) {
    return (
      <div className="request-detail p-8">
        <h1>{isEdit ? 'Edit health site' : 'New health site'}</h1>
        <p className="muted mt-4">
          Create at least one{' '}
          <Link href="/admin/templates/create" className="link">
            Liquid template
          </Link>{' '}
          before adding a health site.
        </p>
        <p className="mt-6">
          <Link href="/admin/health-sites" className="link">
            ← Health sites
          </Link>
        </p>
      </div>
    )
  }

  const selectedTemplateId =
    site &&
    site.templateId > 0 &&
    templates.some((t) => t.id === site.templateId)
      ? site.templateId
      : defaultTemplateId

  return (
    <div className="request-detail p-8">
      <h1>{isEdit ? 'Edit health site' : 'New health site'}</h1>
      <p className="muted mt-2">
        <Link href="/admin/health-sites" className="link">
          ← Health sites
        </Link>
      </p>

      <div className="form-container form-container--wide mt-8">
        <Form key={site?.id ?? 'new'} action={action}>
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
                  Generated from the name when you save. A numeric suffix is added if the slug is taken.{' '}
                  {isEdit && site ? (
                    <>
                      Saved slug: <code>{site.slug}</code>.
                    </>
                  ) : null}
                </p>
              </div>
              <div>
                <label htmlFor="templateId">Template</label>
                <select
                  id="templateId"
                  name="templateId"
                  required
                  defaultValue={String(selectedTemplateId)}
                  data-invalid={errors.templateId ? 'true' : undefined}
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {errors.templateId && <div>{errors.templateId}</div>}
                <p className="muted text-sm mt-1">
                  Liquid markup is edited under{' '}
                  <Link href="/admin/templates" className="link">
                    Admin → Templates
                  </Link>
                  .
                </p>
              </div>
              <div>
                <label id="configuration-label">Configuration (JSON)</label>
                <input type="hidden" name="configuration" value={configuration} />
                <div className="mt-1" role="group" aria-labelledby="configuration-label">
                  <JsonConfigurationEditor
                    value={configuration}
                    onChange={setConfiguration}
                    invalid={Boolean(errors.configuration)}
                  />
                </div>
                <p className="muted text-sm mt-1">Site-specific settings (identifiers, endpoints, flags, etc.).</p>
                {errors.configuration && <div>{errors.configuration}</div>}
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
