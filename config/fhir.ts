import env from '#start/env'
import type { FhirClientConfig } from '#lib/fhir'
import fs from 'node:fs'

/**
 * Application-level FHIR server configuration.
 *
 * - `ehx`: remote server where we submit/poll Tasks.
 * - `local`: local FHIR server where we store processed data.
 *
 * Auth/TLS options match `createFhirClientFromConfig`.
 *
 * By default this config is loaded from `config/fhir.json`.
 * Environment variables can optionally override parts of the config.
 */
function parseJsonEnv(name: string, fallback?: string): any {
  const raw = String(
    fallback === undefined ? env.get(name) : ((env.get(name, fallback) as string | undefined) ?? fallback)
  )
  try {
    return JSON.parse(raw)
  } catch {
    throw new Error(`Invalid JSON in ${name}`)
  }
}

export type PollingConfig = {
  initialDelayMs: number
  maxDelayMs: number
  maxAttempts: number
}

function readJsonFile(url: URL): any {
  const raw = fs.readFileSync(url, 'utf-8')
  return JSON.parse(raw)
}

const fileUrl = new URL('./fhir.json', import.meta.url)
if (!fs.existsSync(fileUrl)) {
  throw new Error('Missing config file: config/fhir.json')
}

const fromFile = readJsonFile(fileUrl) as {
  servers: { ehx: FhirClientConfig; local: FhirClientConfig }
  taskPolling?: Partial<PollingConfig>
}

const envEhx = env.get('FHIR_EHX_CONFIG_JSON', '') as string
const envLocal = env.get('FHIR_LOCAL_CONFIG_JSON', '') as string
const ehx = (envEhx ? parseJsonEnv('FHIR_EHX_CONFIG_JSON') : fromFile.servers.ehx) as FhirClientConfig
const local = (envLocal ? parseJsonEnv('FHIR_LOCAL_CONFIG_JSON') : fromFile.servers.local) as FhirClientConfig
const pollingRaw = {
  ...(fromFile.taskPolling ?? {}),
  ...(parseJsonEnv('FHIR_TASK_POLLING_JSON', '{}') as Partial<PollingConfig>),
} satisfies Partial<PollingConfig>

const fhirConfig = {
  servers: {
    ehx,
    local,
  },
  taskPolling: {
    initialDelayMs: pollingRaw.initialDelayMs ?? 5_000,
    maxDelayMs: pollingRaw.maxDelayMs ?? 5 * 60_000,
    maxAttempts: pollingRaw.maxAttempts ?? 20,
  } satisfies PollingConfig,
}

export default fhirConfig

declare module '@adonisjs/core/types' {
  interface Config {
    fhir: {
      servers: {
        ehx: FhirClientConfig
        local: FhirClientConfig
      }
      taskPolling: PollingConfig
    }
  }
}

