import { Liquid } from 'liquidjs'

const engine = new Liquid({
  // Keep templates self-contained; no filesystem includes for now.
  cache: false,
  strictVariables: true,
  strictFilters: false,
})

export async function renderLiquidTemplate(liquid: string, context: Record<string, unknown>): Promise<string> {
  return await engine.parseAndRender(liquid, context)
}

