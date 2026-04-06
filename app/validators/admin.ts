import vine from '@vinejs/vine'

const siteIdString = () => vine.string().trim().minLength(1).maxLength(512)

export const adminHealthSiteStoreValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255),
    systemId: siteIdString(),
    systemIdValue: siteIdString(),
    mrnSystemId: siteIdString(),
    template: vine.string().trim().minLength(1).maxLength(65535),
    /** Form sends "0" | "1" from `<select name="isActive">`. */
    isActive: vine.enum(['0', '1']).transform((v) => v === '1'),
  })
)

export const adminHealthSiteUpdateValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255),
    systemId: siteIdString(),
    systemIdValue: siteIdString(),
    mrnSystemId: siteIdString(),
    template: vine.string().trim().minLength(1).maxLength(65535),
    isActive: vine.enum(['0', '1']).transform((v) => v === '1'),
  })
)

export const adminUserUpdateValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().maxLength(255).optional().nullable(),
    role: vine.enum(['admin', 'requester'] as const),
  })
)
