import fhirpath from 'fhirpath'
// Subpath typings are not published; runtime resolves via package "fhir-context".
import fhirR4 from 'fhirpath/fhir-context/r4/index.js'
import type { FhirClient } from '#lib/fhir'

type FhirIdentifier = { system?: string; value?: string }

export type ProcessTaskOutputsResult = {
  idMap: Record<string, { system: string; value: string }>
  downloadedUrls: string[]
  totalCount: number
  countsByResourceType: Record<string, number>
}

const REFERENCE_FHIRPATH = 'descendants().where($this is Reference)'

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeIdentifierSystem(systemId: unknown): string {
  if (typeof systemId !== 'string' || systemId.trim().length === 0) {
    throw new Error('Health site configuration missing systemId')
  }
  return systemId.trim()
}

function extractValueUrlsFromTask(task: any): string[] {
  const outputs = Array.isArray(task?.output) ? task.output : []
  const urls: string[] = []
  for (const o of outputs) {
    const valueUrl = o?.valueUrl ?? o?.value?.url ?? o?.value?.valueUrl
    if (typeof valueUrl === 'string' && valueUrl.trim().length > 0) {
      urls.push(valueUrl.trim())
    }
  }
  return Array.from(new Set(urls))
}

function parseNdjson(text: string): any[] {
  const lines = text.split('\n')
  const out: any[] = []
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const obj = JSON.parse(line) as any
    if (!obj || typeof obj !== 'object') continue
    out.push(obj)
  }
  return out
}

async function downloadNdjsonResources(args: { fhir: FhirClient; urls: string[] }): Promise<{
  downloadedUrls: string[]
  resources: any[]
}> {
  const downloadedUrls: string[] = []
  const resources: any[] = []

  for (const url of args.urls) {
    const res = await args.fhir.requestAnyResponse<string>({
      method: 'GET',
      url,
      responseType: 'text',
      headers: {
        accept: 'application/fhir+ndjson, application/x-ndjson, application/ndjson, text/plain',
      },
    })
    const text = typeof res.data === 'string' ? res.data : String(res.data ?? '')
    downloadedUrls.push(url)
    resources.push(...parseNdjson(text))
  }

  return { downloadedUrls, resources }
}

function ensureIdentifierArray(resource: any): FhirIdentifier[] {
  if (!Array.isArray(resource.identifier)) {
    resource.identifier = []
  }
  return resource.identifier as FhirIdentifier[]
}

function addIdentifierIfMissing(resource: any, system: string, value: string) {
  const ids = ensureIdentifierArray(resource)
  const exists = ids.some((i) => i?.system === system && i?.value === value)
  if (!exists) {
    ids.push({ system, value })
  }
}

function addIdentifiersAndBuildIdMap(args: { resources: any[]; systemId: string }): Record<string, { system: string; value: string }> {
  const idMap: Record<string, { system: string; value: string }> = {}

  for (const r of args.resources) {
    const resourceType = r?.resourceType
    const id = r?.id
    if (typeof resourceType !== 'string' || typeof id !== 'string' || id.length === 0) {
      throw new Error('NDJSON contained a resource missing resourceType/id')
    }

    addIdentifierIfMissing(r, args.systemId, id)
    idMap[`${resourceType}/${id}`] = { system: args.systemId, value: id }
  }

  return idMap
}

function buildConditionalRef(resourceType: string, system: string, value: string): string {
  // As requested (non-encoded) for Reference.reference rewriting.
  return `${resourceType}?identifier=${system}|${value}`
}

function buildConditionalUrlForBundle(resourceType: string, system: string, value: string): string {
  // Encode for URL safety in transaction bundle request.url
  return `${resourceType}?identifier=${encodeURIComponent(system)}|${encodeURIComponent(value)}`
}

function collectReferenceStringsViaFhirpath(resource: any): string[] {
  const matches = fhirpath.evaluate(resource, REFERENCE_FHIRPATH, undefined, fhirR4) as unknown[]
  const refs: string[] = []
  for (const m of matches) {
    if (isObject(m) && typeof m.reference === 'string') {
      refs.push(m.reference)
    }
  }
  return Array.from(new Set(refs))
}

function rewriteReferenceFieldsInPlace(resource: any, replacements: Map<string, string>) {
  const visit = (node: any) => {
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (!isObject(node)) return

    for (const [k, v] of Object.entries(node)) {
      if (k === 'reference' && typeof v === 'string') {
        const repl = replacements.get(v)
        if (repl) {
          node[k] = repl
        }
      } else {
        visit(v)
      }
    }
  }
  visit(resource)
}

function rewriteReferencesToConditionalIdentifiers(args: { resources: any[]; systemId: string }) {
  for (const r of args.resources) {
    const refs = collectReferenceStringsViaFhirpath(r)
    if (refs.length === 0) continue

    const replacements = new Map<string, string>()
    for (const ref of refs) {
      const m = /^([A-Za-z][A-Za-z0-9]*)\/([^/]+)$/.exec(ref)
      if (!m) continue
      const [, type, value] = m
      replacements.set(ref, buildConditionalRef(type, args.systemId, value))
    }
    if (replacements.size > 0) {
      rewriteReferenceFieldsInPlace(r, replacements)
    }
  }
}

function buildTransactionBundleForConditionalUpdates(args: { resources: any[]; systemId: string }) {
  return {
    resourceType: 'Bundle',
    type: 'transaction',
    entry: args.resources.map((r) => {
      const resourceType = String(r.resourceType)
      const value = String(r.id)
      return {
        resource: r,
        request: {
          method: 'PUT',
          url: buildConditionalUrlForBundle(resourceType, args.systemId, value),
        },
      }
    }),
  }
}

export async function processCompletedTaskOutputs(args: {
  task: any
  siteConfigurationJson: string
  fhir: FhirClient
  localFhir: FhirClient
}): Promise<ProcessTaskOutputsResult> {
  const siteCfg = JSON.parse(args.siteConfigurationJson) as any
  const systemId = normalizeIdentifierSystem(siteCfg?.systemId)

  const urls = extractValueUrlsFromTask(args.task)
  const downloadedUrls: string[] = []

  const idMap: Record<string, { system: string; value: string }> = {}
  const countsByResourceType: Record<string, number> = {}
  let totalCount = 0

  // Process each NDJSON file independently and submit a transaction bundle per file.
  for (const url of urls) {
    const { resources } = await downloadNdjsonResources({ fhir: args.fhir, urls: [url] })
    downloadedUrls.push(url)

    const fileIdMap = addIdentifiersAndBuildIdMap({ resources, systemId })
    for (const [k, v] of Object.entries(fileIdMap)) {
      idMap[k] = v
    }

    rewriteReferencesToConditionalIdentifiers({ resources, systemId })

    for (const r of resources) {
      const rt = String(r.resourceType ?? 'Unknown')
      countsByResourceType[rt] = (countsByResourceType[rt] ?? 0) + 1
      totalCount += 1
    }

    const bundle = buildTransactionBundleForConditionalUpdates({ resources, systemId })
    await args.localFhir.transaction(bundle)
  }

  return { idMap, downloadedUrls, totalCount, countsByResourceType }
}

