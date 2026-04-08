import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import fs from 'node:fs'
import path from 'node:path'

function safeBundleName(name: unknown): string | null {
  if (typeof name !== 'string') return null
  const trimmed = name.trim()
  if (!trimmed) return null
  // prevent traversal + absolute paths; allow nested paths under fhir_data
  if (trimmed.includes('..')) return null
  const normalized = trimmed.replace(/\\/g, '/').replace(/^\/+/, '')
  return normalized
}

function listBundleFilesRecursive(rootDir: string): string[] {
  if (!fs.existsSync(rootDir)) return []

  const out: string[] = []
  const walk = (absDir: string) => {
    const entries = fs.readdirSync(absDir, { withFileTypes: true })
    for (const ent of entries) {
      const abs = path.join(absDir, ent.name)
      if (ent.isDirectory()) {
        walk(abs)
      } else if (ent.isFile() && ent.name.endsWith('.json')) {
        out.push(path.relative(rootDir, abs).replace(/\\/g, '/'))
      }
    }
  }

  walk(rootDir)
  return out.sort((a, b) => a.localeCompare(b))
}

export default class ReviewController {
  async show({ inertia, request, params, response }: HttpContext) {
    const requestId = Number(params.id)
    if (!Number.isFinite(requestId)) {
      return response.badRequest('Invalid request id')
    }

    const fhirDataDir = app.makePath('fhir_data')
    const bundles = listBundleFilesRecursive(fhirDataDir)

    const requestedBundle = safeBundleName(request.input('bundle'))
    const selectedBundle = requestedBundle && bundles.includes(requestedBundle) ? requestedBundle : bundles[0] ?? null

    let bundle: any = null
    let bundleError: string | null = null
    if (selectedBundle) {
      try {
        const filePath = path.resolve(fhirDataDir, selectedBundle)
        const withinRoot = filePath.startsWith(path.resolve(fhirDataDir) + path.sep)
        if (!withinRoot) {
          throw new Error('Invalid bundle path')
        }
        const raw = fs.readFileSync(filePath, 'utf-8')
        bundle = JSON.parse(raw)
      } catch (e) {
        bundleError = e instanceof Error ? e.message : 'Failed to load bundle'
      }
    }

    return inertia.render('review/show', {
      requestId,
      bundles,
      selectedBundle,
      bundle,
      bundleError,
    })
  }
}

