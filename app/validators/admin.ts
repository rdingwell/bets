import vine from '@vinejs/vine'

const liquidField = () => vine.string().trim().minLength(1).maxLength(65535)
const jsonConfigurationField = () => vine.string().trim().maxLength(65535)

export const adminTemplateStoreValidator = vine.compile(
  vine.object({
    name: vine
      .string()
      .trim()
      .minLength(1)
      .maxLength(255)
      .unique({ table: 'templates', column: 'name' }),
    liquid: liquidField(),
  })
)

export const adminTemplateUpdateValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255),
    liquid: liquidField(),
  })
)

export const adminHealthSiteStoreValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255),
    templateId: vine.number({ strict: false }).positive().withoutDecimals(),
    configuration: jsonConfigurationField(),
    isActive: vine.enum(['0', '1']).transform((v) => v === '1'),
  })
)

export const adminHealthSiteUpdateValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255),
    templateId: vine.number({ strict: false }).positive().withoutDecimals(),
    configuration: jsonConfigurationField(),
    isActive: vine.enum(['0', '1']).transform((v) => v === '1'),
  })
)

export const adminUserUpdateValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().maxLength(255).optional().nullable(),
    role: vine.enum(['admin', 'requester'] as const),
  })
)
