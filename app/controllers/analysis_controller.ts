import type { HttpContext } from '@adonisjs/core/http'
import { chat } from '#services/llm_service'
import { translateCqlToElm } from '#lib/cql_translator'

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
      const { elm, errors } = await translateCqlToElm(cql)
      return response.json({ elm, errors })
    } catch (e: any) {
      return response.internalServerError({
        error: `CQL translation failed: ${e?.message ?? String(e)}`,
      })
    }
  }
}
