import vine from '@vinejs/vine'

/**
 * Minimal runtime validator for `FhirClientConfig`.
 * We keep this intentionally permissive and only validate presence/shape
 * for things we must have to run.
 */
export const createFhirClientConfigValidator = vine.compile(
  vine.object({
    baseUrl: vine.string().trim().minLength(1),
    timeoutMs: vine.number().optional(),
    tls: vine.any().optional(),
    auth: vine.any().optional(),
    defaultHeaders: vine.any().optional(),
  })
)

