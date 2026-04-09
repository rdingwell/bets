import type { HttpContext } from '@adonisjs/core/http'
import { chat } from '#services/llm_service'

export default class AnalysisController {
  async chat({ request, response }: HttpContext) {
    const body = request.body()
    const message = typeof body?.message === 'string' ? body.message.trim() : ''
    if (!message) {
      return response.badRequest({ error: 'Message is required' })
    }

    const conversationHistory = Array.isArray(body?.conversationHistory)
      ? body.conversationHistory
      : []
    const bundleSummary = typeof body?.bundleSummary === 'string' ? body.bundleSummary : ''
    const bundle = body?.bundle ?? undefined

    try {
      const content = await chat({
        message,
        conversationHistory,
        bundleSummary,
        bundle,
      })
      return response.json({ content })
    } catch (e: any) {
      return response.internalServerError({
        error: e?.message ?? 'LLM request failed',
      })
    }
  }

  async cqlTranslate({ request, response }: HttpContext) {
    const body = request.body()
    const cql = typeof body?.cql === 'string' ? body.cql.trim() : ''
    if (!cql) {
      return response.badRequest({ error: 'CQL source is required' })
    }

    try {
      const cqlToElmUrl = process.env.CQL_TO_ELM_URL || 'https://cql-translation-service.fly.dev/cql/translator'
      const resp = await fetch(cqlToElmUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/cql',
          'Accept': 'application/elm+json',
        },
        body: cql,
      })

      if (!resp.ok) {
        const text = await resp.text()
        return response.status(resp.status).json({
          error: `CQL translation failed: ${text}`,
        })
      }

      const elm = await resp.json()
      return response.json({ elm })
    } catch (e: any) {
      return response.internalServerError({
        error: `CQL translation service error: ${e?.message ?? String(e)}. Configure CQL_TO_ELM_URL env var to point to a CQL translation service.`,
      })
    }
  }
}
