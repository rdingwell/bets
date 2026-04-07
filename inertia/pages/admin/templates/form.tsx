import { Form, Link } from '@adonisjs/inertia/react'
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
    <div className="request-detail p-8">
      <h1>{isEdit ? 'Edit template' : 'New template'}</h1>
      <p className="muted mt-2">
        <Link href="/admin/templates" className="link">
          ← Templates
        </Link>
      </p>

      <div className="form-container form-container--wide mt-8">
        <Form key={template?.id ?? 'new'} action={action}>
          {({ errors }) => (
            <>
              <div>
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  defaultValue={template?.name ?? ''}
                  data-invalid={errors.name ? 'true' : undefined}
                />
                {errors.name && <div>{errors.name}</div>}
              </div>
              <div>
                <label id="liquid-label">Liquid</label>
                <input type="hidden" name="liquid" value={liquid} />
                <div className="mt-1" role="group" aria-labelledby="liquid-label">
                  <LiquidTemplateEditor
                    value={liquid}
                    onChange={setLiquid}
                    invalid={Boolean(errors.liquid)}
                  />
                </div>
                {errors.liquid && <div>{errors.liquid}</div>}
              </div>
              <div>
                <button type="submit" className="button">
                  {isEdit ? 'Save changes' : 'Create template'}
                </button>
              </div>
            </>
          )}
        </Form>
      </div>
    </div>
  )
}

export default AdminTemplateForm
