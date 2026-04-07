import { Form, Link } from '@adonisjs/inertia/react'
import AdminPage from '~/components/admin/AdminPage'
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
      <AdminPage
        title="Admin"
        subtitle="Manage templates, health sites, and user access"
        crumbs={
          <div className="flex items-center gap-2">
            <Link href="/admin" className="underline">
              Admin
            </Link>
            <span>/</span>
            <Link href="/admin/health-sites" className="underline">
              Health sites
            </Link>
            <span>/</span>
            <span>{isEdit ? 'Edit' : 'New'}</span>
          </div>
        }
      >
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <div className="text-base font-semibold text-slate-900">
            {isEdit ? 'Edit health site' : 'New health site'}
          </div>
          <p className="text-sm text-slate-600 mt-2">
            Create at least one{' '}
            <Link href="/admin/templates/create" className="underline">
              Liquid template
            </Link>{' '}
            before adding a health site.
          </p>
          <div className="mt-5">
            <Link href="/admin/health-sites" className="text-sm text-slate-600 underline">
              ← Health sites
            </Link>
          </div>
        </div>
      </AdminPage>
    )
  }

  const selectedTemplateId =
    site &&
    site.templateId > 0 &&
    templates.some((t) => t.id === site.templateId)
      ? site.templateId
      : defaultTemplateId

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
          <Link href="/admin/health-sites" className="underline">
            Health sites
          </Link>
          <span>/</span>
          <span>{isEdit ? 'Edit' : 'New'}</span>
        </div>
      }
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <div className="text-base font-semibold text-slate-900">
          {isEdit ? 'Edit health site' : 'New health site'}
        </div>
        <div className="mt-1">
          <Link href="/admin/health-sites" className="text-sm text-slate-600 underline">
            ← Health sites
          </Link>
        </div>

        <div className="mt-6">
          <Form key={site?.id ?? 'new'} action={action}>
            {({ errors }) => (
              <div className="grid gap-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    defaultValue={site?.name ?? ''}
                    onInput={(e) => setNameForSlugPreview(e.currentTarget.value)}
                    data-invalid={errors.name ? 'true' : undefined}
                    className="mt-2 w-full min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  />
                  {errors.name && <div className="text-sm text-red-600 mt-2">{errors.name}</div>}
                </div>

                <div>
                  <label htmlFor="slug-preview" className="block text-sm font-medium text-slate-700">
                    Slug
                  </label>
                  <input
                    id="slug-preview"
                    type="text"
                    readOnly
                    tabIndex={-1}
                    value={slugPreview}
                    aria-readonly="true"
                    className="mt-2 w-full min-h-[3rem] px-4 py-3.5 bg-slate-50 border border-slate-200/90 rounded-xl text-[15px] text-slate-700 shadow-sm cursor-default"
                  />
                  <p className="text-sm text-slate-600 mt-2">
                    Generated from the name when you save. A numeric suffix is added if the slug is taken.{' '}
                    {isEdit && site ? (
                      <>
                        Saved slug: <code className="text-[13px]">{site.slug}</code>.
                      </>
                    ) : null}
                  </p>
                </div>

                <div>
                  <label htmlFor="templateId" className="block text-sm font-medium text-slate-700">
                    Template
                  </label>
                  <select
                    id="templateId"
                    name="templateId"
                    required
                    defaultValue={String(selectedTemplateId)}
                    data-invalid={errors.templateId ? 'true' : undefined}
                    className="mt-2 w-full min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  {errors.templateId && <div className="text-sm text-red-600 mt-2">{errors.templateId}</div>}
                  <p className="text-sm text-slate-600 mt-2">
                    Liquid markup is edited under{' '}
                    <Link href="/admin/templates" className="underline">
                      Admin → Templates
                    </Link>
                    .
                  </p>
                </div>

                <div>
                  <label id="configuration-label" className="block text-sm font-medium text-slate-700">
                    Configuration (JSON)
                  </label>
                  <input type="hidden" name="configuration" value={configuration} />
                  <div className="mt-2" role="group" aria-labelledby="configuration-label">
                    <JsonConfigurationEditor
                      value={configuration}
                      onChange={setConfiguration}
                      invalid={Boolean(errors.configuration)}
                    />
                  </div>
                  <p className="text-sm text-slate-600 mt-2">
                    Site-specific settings (identifiers, endpoints, flags, etc.).
                  </p>
                  {errors.configuration && <div className="text-sm text-red-600 mt-2">{errors.configuration}</div>}
                </div>

                <div>
                  <label htmlFor="isActive" className="block text-sm font-medium text-slate-700">
                    Active
                  </label>
                  <select
                    id="isActive"
                    name="isActive"
                    defaultValue={site?.isActive ? '1' : '0'}
                    data-invalid={errors.isActive ? 'true' : undefined}
                    className="mt-2 w-full min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  >
                    <option value="1">Yes</option>
                    <option value="0">No</option>
                  </select>
                  {errors.isActive && <div className="text-sm text-red-600 mt-2">{errors.isActive}</div>}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="min-h-[3rem] px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-[15px] font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25"
                  >
                    {isEdit ? 'Save changes' : 'Create site'}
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

export default AdminHealthSiteForm
