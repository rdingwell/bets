import { Form, Link } from '@adonisjs/inertia/react'
import AdminPage from '~/components/admin/AdminPage'
import LiquidTemplateEditor from '~/components/admin/LiquidTemplateEditor'
import { useEffect, useState, type FC } from 'react'

type Template = {
  id: number
  name: string
  liquid: string
}

type Props = { template: Template | null }

const AdminTemplateForm: FC<Props> = ({ template }) => {
  const isEdit = template !== null
  const action =
    template !== null
      ? { url: `/admin/templates/${template.id}`, method: 'put' as const }
      : { url: '/admin/templates', method: 'post' as const }

  const [liquid, setLiquid] = useState(template?.liquid ?? '')

  useEffect(() => {
    setLiquid(template?.liquid ?? '')
  }, [template?.id, template?.liquid])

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
          <Link href="/admin/templates" className="underline">
            Templates
          </Link>
          <span>/</span>
          <span>{isEdit ? 'Edit' : 'New'}</span>
        </div>
      }
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <div className="text-base font-semibold text-slate-900">{isEdit ? 'Edit template' : 'New template'}</div>
        <div className="mt-1">
          <Link href="/admin/templates" className="text-sm text-slate-600 underline">
            ← Templates
          </Link>
        </div>

        <div className="mt-6">
          <Form key={template?.id ?? 'new'} action={action}>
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
                    defaultValue={template?.name ?? ''}
                    data-invalid={errors.name ? 'true' : undefined}
                    className="mt-2 w-full min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  />
                  {errors.name && <div className="text-sm text-red-600 mt-2">{errors.name}</div>}
                </div>

                <div>
                  <label id="liquid-label" className="block text-sm font-medium text-slate-700">
                    Liquid
                  </label>
                  <input type="hidden" name="liquid" value={liquid} />
                  <div className="mt-2" role="group" aria-labelledby="liquid-label">
                    <LiquidTemplateEditor value={liquid} onChange={setLiquid} invalid={Boolean(errors.liquid)} />
                  </div>
                  {errors.liquid && <div className="text-sm text-red-600 mt-2">{errors.liquid}</div>}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="min-h-[3rem] px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-[15px] font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25"
                  >
                    {isEdit ? 'Save changes' : 'Create template'}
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

export default AdminTemplateForm
